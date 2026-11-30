import { describe, expect, it } from 'vitest'
import type { Activity } from '../types'
import { MAIN_HALLS } from '../data/mainHalls'
import {
  categorizeLocation,
  containsNormalizedPhrase,
  createActivity,
  extractRoomTags,
  getAvailabilityForQuery,
  activityDurationDays,
  isRoutineActivity,
  getActivitiesForBuilding,
  getMatchingActivitiesForRoom,
  getRoomAvailability,
  getRoomGroupsForBuilding,
  matchesCategory,
  matchesKeyword,
  normalizeApproval,
  normalizeText,
} from './activity'

function makeActivity(overrides: Partial<Parameters<typeof createActivity>[0]> = {}): Activity {
  return createActivity({
    rowNumber: 2,
    startDate: '2026-12-01',
    endDate: '2026-12-01',
    title: 'Kegiatan',
    location: 'Aula C',
    approvalRaw: 'Ya',
    ...overrides,
  })
}

const atriumC = MAIN_HALLS.find((room) => room.id === 'aula-c')!
const atriumE = MAIN_HALLS.find((room) => room.id === 'aula-e')!
const atriumF = MAIN_HALLS.find((room) => room.id === 'aula-f')!
const gku1 = MAIN_HALLS.find((room) => room.id === 'aula-gku1')!
const gsg = MAIN_HALLS.find((room) => room.id === 'gsg')!

describe('normalization helpers', () => {
  it('normalizes text, accents, ampersands, and punctuation', () => {
    expect(normalizeText('  Ruang  Kelas & Lab — Lt. 2 ')).toBe(
      'ruang kelas dan lab lt 2',
    )
  })

  it('matches phrases on word boundaries', () => {
    expect(containsNormalizedPhrase('aula c lantai 1', 'aula c')).toBe(true)
    expect(containsNormalizedPhrase('aula ceria', 'aula c')).toBe(false)
    expect(containsNormalizedPhrase('aula gku 1', 'gku 1')).toBe(true)
  })
})

describe('approval classification', () => {
  it.each([
    ['Ya', 'approved'],
    ['Disetujui Sarpras', 'approved'],
    ['sudah acc', 'approved'],
    ['Tidak', 'rejected'],
    ['Tidak disetujui', 'rejected'],
    ['Revisi', 'rejected'],
    ['', 'pending'],
    ['Menunggu ACC', 'pending'],
  ] as const)('classifies %j as %s', (raw, expected) => {
    expect(normalizeApproval(raw)).toBe(expected)
  })
})

describe('categories and room tags', () => {
  it('detects aula, kelas, and outdoor categories from the union of texts', () => {
    expect(categorizeLocation('Aula C', '', '')).toEqual(['aula'])
    expect(categorizeLocation('Kelas', 'GK2-406', '')).toEqual(['kelas'])
    expect(categorizeLocation('Pelataran Gedung E', '', '')).toEqual(['outdoor'])
    expect(categorizeLocation('Pelataran Gedung Labtek 4')).toEqual(['outdoor'])
    expect(categorizeLocation('Parkiran LABTEK 4')).toEqual(['outdoor'])
    expect(categorizeLocation('Kebun Raya Arboretum outdoor')).toEqual(['outdoor'])
    expect(categorizeLocation('Ruang 12', 'Aula C', 'Lapangan')).toEqual(['aula', 'outdoor'])
  })

  it('extracts classroom tags', () => {
    expect(extractRoomTags('Kelas', 'GK2-406', 'dipindah ke kelas 311')).toEqual([
      'GK2-406',
      'GK2',
      'Kelas 311',
    ])
    expect(extractRoomTags('GK1-201')).toEqual(['GK1-201', 'GK1'])
  })

  it('classifies E/F room formats and basement lists as classrooms', () => {
    for (const location of ['GK 1', 'GKU 2', 'E303', 'Ged E 304', 'F 005', 'Gedung F Lantai basement 005, 008']) {
      expect(categorizeLocation(location)).toContain('kelas')
    }
    expect(categorizeLocation('Aula Gedung E')).toEqual(['aula'])
    expect(categorizeLocation('Aula F')).toEqual(['aula'])
    expect(categorizeLocation('Labtek 3 Studio ARL')).toContain('labtek')
    expect(extractRoomTags('Gedung F Lantai basement 005, 008')).toEqual(['F005', 'F008'])
  })
})

describe('hall availability', () => {
  it('marks a hall occupied when any approved row matches location, approved room, or notes', () => {
    const activities = [
      makeActivity({ location: 'Aula C' }),
      makeActivity({ location: 'Kelas', approvedRoom: 'Aula C' }),
      makeActivity({ location: 'Kelas', notes: 'Dipindahkan ke Aula C.' }),
    ]
    const availability = getRoomAvailability(atriumC, activities)
    expect(availability.status).toBe('occupied')
    expect(availability.approved).toHaveLength(3)
  })

  it('marks a hall pending when the only submissions are pending', () => {
    const availability = getRoomAvailability(atriumE, [
      makeActivity({ location: 'Aula E', approvalRaw: '' }),
    ])
    expect(availability.status).toBe('pending')
    expect(availability.primary?.approval).toBe('pending')
  })

  it('marks a hall available when all submissions are rejected', () => {
    const availability = getRoomAvailability(atriumF, [
      makeActivity({ location: 'Aula F', approvalRaw: 'Tidak' }),
    ])
    expect(availability.status).toBe('available')
    expect(availability.approved).toHaveLength(0)
    expect(availability.primary).toBeNull()
  })

  it('prefers an approved row over an earlier pending row', () => {
    const availability = getRoomAvailability(atriumC, [
      makeActivity({ location: 'Aula C', approvalRaw: '', startMinutes: 60 }),
      makeActivity({
        location: 'Aula C',
        approvalRaw: 'Ya',
        startMinutes: 120,
        title: 'Disetujui',
      }),
    ])
    expect(availability.status).toBe('occupied')
    expect(availability.primary?.title).toBe('Disetujui')
  })

  it('matches a hall with extra location words but not a similar name', () => {
    const activities = [
      makeActivity({ location: 'Aula C Lantai 1' }),
      makeActivity({ location: 'Aula Ceria' }),
      makeActivity({ location: 'Aula GKU 2' }),
      makeActivity({ location: 'Aula GKU-1' }),
    ]
    expect(getMatchingActivitiesForRoom(activities, atriumC.aliases)).toHaveLength(1)
    expect(getMatchingActivitiesForRoom(activities, gku1.aliases)).toHaveLength(1)
  })

  it('recognizes Aula GKU 2 in supported word orders and hyphenation', () => {
    const aulaGku2 = MAIN_HALLS.find((room) => room.id === 'aula-gku2')!
    expect(MAIN_HALLS).toHaveLength(6)
    expect(getMatchingActivitiesForRoom([
      makeActivity({ location: 'Aula GKU 2' }),
      makeActivity({ location: 'Aula GKU-2' }),
      makeActivity({ location: 'GKU 2 Aula' }),
      makeActivity({ location: 'GKU2 Aula' }),
    ], aulaGku2.aliases)).toHaveLength(4)
  })

  it('matches GSG hall aliases but excludes Lapangan GSG', () => {
    expect(categorizeLocation('Gedung Serbaguna')).toContain('aula')
    expect(categorizeLocation('Lapangan GSG')).toContain('outdoor')
    expect(categorizeLocation('Lapangan GSG')).not.toContain('aula')
    expect(categorizeLocation('Lapangan mini soccer dan GSG ITERA')).toEqual(['outdoor'])
    const matches = getMatchingActivitiesForRoom([
      makeActivity({ location: 'GSG' }),
      makeActivity({ location: 'Gedung Serba Guna' }),
      makeActivity({ location: 'Lapangan GSG' }),
      makeActivity({ location: 'Lapangan mini soccer dan GSG ITERA' }),
    ], gsg.aliases)
    expect(matches).toHaveLength(2)
  })

  it('prioritizes short hall events before routine bookings and flags long ranges', () => {
    const routine = makeActivity({
      location: 'Aula Gedung C', title: 'Latihan rutin',
      startDate: '2026-03-08', endDate: '2026-12-20', startMinutes: 60,
    })
    const incidental = makeActivity({
      location: 'Aula Gedung C', title: 'Seminar harian',
      startDate: '2026-12-01', endDate: '2026-12-02', startMinutes: 600,
    })
    expect(activityDurationDays(incidental)).toBe(2)
    expect(isRoutineActivity(incidental)).toBe(false)
    expect(isRoutineActivity(routine)).toBe(true)
    const availability = getRoomAvailability(atriumC, [routine, incidental])
    expect(availability.primary?.title).toBe('Seminar harian')
    expect(availability.approved.map((activity) => activity.title)).toEqual(['Seminar harian', 'Latihan rutin'])
  })
})

describe('keyword filtering', () => {
  it('keeps short room letters scoped to the location text', () => {
    const aulaE = makeActivity({ location: 'Aula E', title: 'Seminar' })
    const aulaC = makeActivity({ location: 'Aula C', title: 'E-Sports' })
    expect(matchesKeyword(aulaE, 'aula e')).toBe(true)
    expect(matchesKeyword(aulaC, 'aula e')).toBe(false)
    expect(matchesKeyword(aulaE, 'e')).toBe(true)
    expect(matchesKeyword(aulaC, 'e')).toBe(false)
  })

  it('matches free text and room tags', () => {
    const activity = makeActivity({
      location: 'Kelas',
      approvedRoom: 'GK2-406',
      organizer: 'HMIF',
    })
    expect(matchesKeyword(activity, 'gk2')).toBe(true)
    expect(matchesKeyword(activity, 'hmif')).toBe(true)
    expect(matchesKeyword(activity, 'kelas gk2')).toBe(true)
    expect(matchesKeyword(activity, 'aula')).toBe(false)
  })

  it('filters by category', () => {
    const activity = makeActivity({ location: 'Aula C' })
    expect(matchesCategory(activity, 'all')).toBe(true)
    expect(matchesCategory(activity, 'aula')).toBe(true)
    expect(matchesCategory(activity, 'kelas')).toBe(false)
  })
})

describe('classroom helpers', () => {
  it('keeps each room-area tab scoped to its own category and building', () => {
    const activities = [
      makeActivity({ location: 'Gedung F Lantai 1', approvedRoom: 'F003' }),
      makeActivity({ location: 'Gedung E', approvedRoom: 'E303' }),
      makeActivity({ location: 'Labtek 4 Studio' }),
      makeActivity({ location: 'Lapangan Basket Itera' }),
    ]
    expect(getActivitiesForBuilding(activities, 'F').map((a) => a.approvedRoom)).toEqual(['F003'])
    expect(getActivitiesForBuilding(activities, 'E').map((a) => a.approvedRoom)).toEqual(['E303'])
    expect(getActivitiesForBuilding(activities, 'Labtek').map((a) => a.location)).toEqual(['Labtek 4 Studio'])
    expect(getActivitiesForBuilding(activities, 'Outdoor').map((a) => a.location)).toEqual(['Lapangan Basket Itera'])
  })

  it('groups rooms by building and reports occupancy', () => {
    const activities = [
      makeActivity({ location: 'Kelas', approvedRoom: 'GK2-406', approvalRaw: 'Ya' }),
      makeActivity({ location: 'Kelas', approvedRoom: 'GK2-406', approvalRaw: '' }),
      makeActivity({ location: 'Kelas', approvedRoom: 'GK1-201', approvalRaw: 'Ya' }),
    ]
    const groups = getRoomGroupsForBuilding(activities, 'GK2')
    expect(groups).toHaveLength(1)
    expect(groups[0].label).toBe('GK2-406')
    expect(groups[0].status).toBe('occupied')
    expect(groups[0].activities).toHaveLength(2)
    expect(getRoomGroupsForBuilding(activities, 'GK1')).toHaveLength(1)
  })

  it('checks a free-form room query using location text', () => {
    const activities = [
      makeActivity({ location: 'Kelas', approvedRoom: 'GK2-406', approvalRaw: 'Ya' }),
      makeActivity({ location: 'Kelas', approvedRoom: 'GK2-406', approvalRaw: '' }),
    ]
    const result = getAvailabilityForQuery(activities, '406')
    expect(result.status).toBe('occupied')
    expect(result.matches).toHaveLength(2)
    expect(getAvailabilityForQuery([], '999').status).toBe('available')
  })

  it('matches spaced room numbers against basement room lists', () => {
    const activity = makeActivity({ location: 'Gedung F Lantai basement 005, 008' })
    expect(getAvailabilityForQuery([activity], 'f 005').matches).toHaveLength(1)
    expect(getAvailabilityForQuery([activity], 'F005').matches).toHaveLength(1)
  })
})
