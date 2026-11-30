import type {
  Activity,
  ApprovalStatus,
  ClassroomBuilding,
  LocationCategory,
  LocationFilter,
  RoomAvailability,
  RoomDefinition,
  RoomGroup,
} from '../types'

export function normalizeText(value: string): string {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' dan ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

export function cleanCell(value: unknown): string {
  return String(value ?? '')
    .replace(/^\uFEFF/, '')
    .replace(/\u00a0/g, ' ')
    .trim()
}

export function containsNormalizedPhrase(haystack: string, phrase: string): boolean {
  const normalizedPhrase = normalizeText(phrase)
  if (!normalizedPhrase) return false
  const escaped = normalizedPhrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`\\b${escaped}\\b`, 'u').test(haystack)
}

export function normalizeApproval(rawValue: string): ApprovalStatus {
  const value = normalizeText(rawValue)
  if (!value) return 'pending'
  if (
    /^(tidak|tdk|tida|no)\b/.test(value) ||
    value.includes('ditolak') ||
    value.includes('tidak disetujui') ||
    value.includes('revisi') ||
    value.includes('belum disetujui')
  ) {
    return 'rejected'
  }
  if (
    /^(ya|yes|acc|oke|ok|setuju|disetujui|sudah)\b/.test(value) ||
    value.includes('disetujui') ||
    value.includes('acc sarpras')
  ) {
    return 'approved'
  }
  return 'pending'
}

export function categorizeLocation(...values: string[]): LocationCategory[] {
  const text = normalizeText(values.filter(Boolean).join(' '))
  const categories = new Set<LocationCategory>()
  const isOutdoor = /\b(pelataran|parkir|parkiran|lapangan|kebun raya|arboretum|outdoor)\b/.test(text)
  const isGsg = /\bgsg\b|\bgedung serba guna\b|\bgedung serbaguna\b/.test(text)

  if (/\b(aula|auditorium|auditoria|hall)\b/.test(text) || (isGsg && !/\blapangan\b/.test(text))) categories.add('aula')
  if (!isOutdoor && /\b(labtek|laboratorium|lab|studio|ozt|workshop)\b/.test(text)) categories.add('labtek')
  if (!isOutdoor && !categories.has('aula') && (
    /\b(kelas|ruang|ruangan|basement|gk\s*[12]|gku\s*[12])\b/.test(text) ||
    /\bged(?:ung)?\s*[ef]\s*\d{2,4}\b/.test(text) ||
    /\b[ef]\s*\d{2,4}\b/.test(text)
  )) {
    categories.add('kelas')
  }
  if (isOutdoor || /\b(taman|plaza|halaman|selasar|gazebo|lapang)\b/.test(text)) {
    categories.add('outdoor')
  }
  if (categories.size === 0) categories.add('other')
  return [...categories]
}

export function extractRoomTags(...values: string[]): string[] {
  const text = normalizeText(values.filter(Boolean).join(' '))
  const tags = new Set<string>()

  const gkPattern = /\bgk\s*([12])\s+(\d{2,4})\b/g
  for (const match of text.matchAll(gkPattern)) {
    tags.add(`GK${match[1]}-${match[2]}`)
  }

  const buildingPattern = /\bgk\s*([12])\b/g
  for (const match of text.matchAll(buildingPattern)) {
    tags.add(`GK${match[1]}`)
  }

  const classPattern = /\bkelas\s+([a-z]?\d{2,4})\b/g
  for (const match of text.matchAll(classPattern)) {
    tags.add(`Kelas ${match[1].toUpperCase()}`)
  }

  const roomPattern = /\bruang\s+([a-z]?\d{2,4})\b/g
  for (const match of text.matchAll(roomPattern)) {
    tags.add(`Ruang ${match[1].toUpperCase()}`)
  }

  const buildingRoomPattern = /\b(?:ged(?:ung)?\s*)?([ef])\s*(\d{2,4})\b/g
  for (const match of text.matchAll(buildingRoomPattern)) {
    tags.add(`${match[1].toUpperCase()}${match[2].padStart(3, '0')}`)
  }
  if (/\b(?:gedung\s*)?f\b/.test(text) && /\bbasement\b/.test(text)) {
    for (const match of text.matchAll(/\b(\d{3,4})\b/g)) tags.add(`F${match[1].padStart(3, '0')}`)
  }

  return [...tags]
}

export interface ActivityInput {
  rowNumber: number
  startDate: string
  endDate: string
  rawStartDate?: string
  rawEndDate?: string
  permitType?: string
  title?: string
  location?: string
  organizer?: string
  personInCharge?: string
  participants?: string
  startTimeRaw?: string
  endTimeRaw?: string
  approvalRaw?: string
  approvedRoom?: string
  notes?: string
  startMinutes?: number | null
  endMinutes?: number | null
  startTimeLabel?: string
  endTimeLabel?: string
}

export function createActivity(input: ActivityInput): Activity {
  const permitType = cleanCell(input.permitType)
  const title = cleanCell(input.title)
  const location = cleanCell(input.location)
  const organizer = cleanCell(input.organizer)
  const personInCharge = cleanCell(input.personInCharge)
  const participants = cleanCell(input.participants)
  const startTimeRaw = cleanCell(input.startTimeRaw)
  const endTimeRaw = cleanCell(input.endTimeRaw)
  const approvalRaw = cleanCell(input.approvalRaw)
  const approvedRoom = cleanCell(input.approvedRoom)
  const notes = cleanCell(input.notes)
  const rawStartDate = cleanCell(input.rawStartDate)
  const rawEndDate = cleanCell(input.rawEndDate)
  const approval = normalizeApproval(approvalRaw)
  const locationSearch = normalizeText([location, approvedRoom, notes].join(' '))
  const categories = categorizeLocation(location, approvedRoom, notes)
  const roomTags = extractRoomTags(location, approvedRoom, notes)
  const startMinutes = input.startMinutes ?? null
  const endMinutes = input.endMinutes ?? null
  const startTimeLabel = cleanCell(input.startTimeLabel)
  const endTimeLabel = cleanCell(input.endTimeLabel)

  const searchIndex = normalizeText(
    [
      title,
      permitType,
      location,
      approvedRoom,
      notes,
      organizer,
      personInCharge,
      participants,
      rawStartDate,
      rawEndDate,
      startTimeRaw,
      endTimeRaw,
      roomTags.join(' '),
      categories.join(' '),
      approvalRaw,
      `baris ${input.rowNumber}`,
    ].join(' '),
  )

  return {
    id: `row-${input.rowNumber}`,
    rowNumber: input.rowNumber,
    startDate: input.startDate,
    endDate: input.endDate,
    rawStartDate,
    rawEndDate,
    permitType,
    title,
    location,
    organizer,
    personInCharge,
    participants,
    startTimeRaw,
    endTimeRaw,
    startTimeLabel,
    endTimeLabel,
    startMinutes,
    endMinutes,
    approvalRaw,
    approval,
    approvedRoom,
    notes,
    categories,
    locationSearch,
    searchIndex,
    roomTags,
  }
}

export function isActivityActiveOnDate(activity: Activity, isoDate: string): boolean {
  return activity.startDate <= isoDate && activity.endDate >= isoDate
}

export function matchesCategory(activity: Activity, category: LocationFilter): boolean {
  if (category === 'all') return true
  return activity.categories.includes(category)
}

export function matchesKeyword(activity: Activity, keyword: string): boolean {
  const query = normalizeText(keyword)
  if (!query) return true

  // A bare single-letter query is a room identifier, not free text. It must
  // skip the substring pass, otherwise "e" matches nearly every search index.
  const isSingleLetter = /^[a-z]$/.test(query)
  if (!isSingleLetter && activity.searchIndex.includes(query)) return true

  // Short tokens are kept for room letters ("aula e", "gedung f"), but must
  // match a whole word in the location text so "e" does not hit every row.
  const tokens = query
    .split(' ')
    .filter((token) => token.length >= 2 || /^[a-z]$/.test(token))
  if (tokens.length === 0) return false

  const locationWords = new Set(activity.locationSearch.split(' '))
  return tokens.every((token) =>
    token.length === 1
      ? locationWords.has(token)
      : activity.searchIndex.includes(token),
  )
}

export function getMatchingActivitiesForRoom(
  activities: Activity[],
  aliases: string[],
): Activity[] {
  const isGsg = aliases.some((alias) => normalizeText(alias) === 'gsg')
  return activities.filter((activity) => {
    if (isGsg && /\blapangan\b/.test(normalizeText(activity.location))) return false
    return aliases.some((alias) => containsNormalizedPhrase(activity.locationSearch, alias))
  })
}

export function getRoomAvailability(
  room: RoomDefinition,
  activities: Activity[],
): RoomAvailability {
  const matches = getMatchingActivitiesForRoom(activities, room.aliases)
  const approved = matches
    .filter((activity) => activity.approval === 'approved')
    .sort(sortByDurationThenTime)
  const pending = matches
    .filter((activity) => activity.approval === 'pending')
    .sort(sortByDurationThenTime)
  const prioritized = [...approved, ...pending].sort(sortByDurationThenTime)
  const status =
    approved.length > 0 ? 'occupied' : pending.length > 0 ? 'pending' : 'available'

  return {
    room,
    status,
    approved,
    pending,
    primary: prioritized[0] ?? null,
  }
}

export function activityDurationDays(activity: Activity): number {
  const start = Date.parse(`${activity.startDate}T00:00:00Z`)
  const end = Date.parse(`${activity.endDate}T00:00:00Z`)
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return Number.MAX_SAFE_INTEGER
  return Math.floor((end - start) / 86_400_000) + 1
}

export function isRoutineActivity(activity: Activity): boolean {
  return activityDurationDays(activity) > 14
}

export function sortByDurationThenTime(a: Activity, b: Activity): number {
  return (
    activityDurationDays(a) - activityDurationDays(b) ||
    (a.approval === b.approval ? 0 : a.approval === 'approved' ? -1 : 1) ||
    sortByTime(a, b)
  )
}

export function sortByTime(a: Activity, b: Activity): number {
  const aTime = a.startMinutes ?? Number.MAX_SAFE_INTEGER
  const bTime = b.startMinutes ?? Number.MAX_SAFE_INTEGER
  if (aTime !== bTime) return aTime - bTime
  return a.title.localeCompare(b.title, 'id')
}

export function getRoomGroupsForBuilding(
  activities: Activity[],
  building: ClassroomBuilding,
): RoomGroup[] {
  if (building === 'Labtek' || building === 'Outdoor') {
    const category = building === 'Labtek' ? 'labtek' : 'outdoor'
    return activities.filter((a) => a.categories.includes(category)).map((activity) => ({
      label: activity.location || activity.approvedRoom || 'Labtek / Studio',
      status: activity.approval === 'approved' ? 'occupied' : activity.approval === 'pending' ? 'pending' : 'available',
      activities: [activity], approved: activity.approval === 'approved' ? [activity] : [], pending: activity.approval === 'pending' ? [activity] : [],
    }))
  }
  const buildingPrefix = `${building}-`
  const groupLabels = new Set<string>()
  if (building === 'E') ['E110', ...Array.from({ length: 13 }, (_, i) => `E${301 + i}`)].forEach((room) => groupLabels.add(room))
  if (building === 'F') ['F005', 'F006', 'F007', 'F008', 'F206', 'F212', 'F214', 'F303', 'F304'].forEach((room) => groupLabels.add(room))

  for (const activity of activities) {
    if (!activity.categories.includes('kelas') || activity.categories.includes('outdoor')) continue
    for (const tag of activity.roomTags) {
      if (building === 'GK1' || building === 'GK2' ? tag.startsWith(buildingPrefix) : new RegExp(`^${building}\\d{3,4}$`).test(tag)) groupLabels.add(tag)
    }
  }

  const normalizedBuilding = normalizeText(building)

  return [...groupLabels]
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((label) => {
      const matching = activities.filter((activity) => {
        if (!activity.categories.includes('kelas') || activity.categories.includes('outdoor')) return false
        if (!activity.roomTags.includes(label) && !activity.locationSearch.replace(/\s+/g, '').includes(label.toLowerCase())) return false
        return (
          containsNormalizedPhrase(activity.locationSearch, building) ||
          activity.locationSearch.includes(normalizedBuilding)
        )
      })
      const approved = matching
        .filter((activity) => activity.approval === 'approved')
        .sort(sortByTime)
      const pending = matching
        .filter((activity) => activity.approval === 'pending')
        .sort(sortByTime)
      const status =
        approved.length > 0 ? 'occupied' : pending.length > 0 ? 'pending' : 'available'
      return {
        label,
        status,
        activities: matching.sort(sortByTime),
        approved,
        pending,
      }
    })
}

export function getActivitiesForBuilding(activities: Activity[], building: ClassroomBuilding): Activity[] {
  if (building === 'Labtek') return activities.filter((activity) => activity.categories.includes('labtek'))
  if (building === 'Outdoor') return activities.filter((activity) => activity.categories.includes('outdoor'))
  return activities.filter((activity) => {
    if (!activity.categories.includes('kelas') || activity.categories.includes('outdoor')) return false
    if (building === 'GK1' || building === 'GK2') {
      return activity.roomTags.some((tag) => tag === building || tag.startsWith(`${building}-`))
    }
    return activity.roomTags.some((tag) => new RegExp(`^${building}\\d{3,4}$`).test(tag))
  })
}

export function getAvailabilityForQuery(
  activities: Activity[],
  query: string,
): {
  status: 'occupied' | 'pending' | 'available'
  matches: Activity[]
  approved: Activity[]
  pending: Activity[]
} {
  const normalizedQuery = normalizeText(query).replace(/\s+/g, '')
  const matches = normalizedQuery
    ? activities.filter((activity) => {
        const searchable = activity.locationSearch.replace(/\s+/g, '')
        if (searchable.includes(normalizedQuery) || activity.roomTags.some((tag) => tag.replace(/\s+/g, '').toLowerCase() === normalizedQuery)) return true
        const queryTokens = normalizeText(query).split(' ').filter((token) => token.length >= 2)
        return (
          queryTokens.length > 0 &&
          queryTokens.every((token) => activity.locationSearch.includes(token))
        )
      })
    : []
  const approved = matches
    .filter((activity) => activity.approval === 'approved')
    .sort(sortByTime)
  const pending = matches
    .filter((activity) => activity.approval === 'pending')
    .sort(sortByTime)
  const status =
    approved.length > 0 ? 'occupied' : pending.length > 0 ? 'pending' : 'available'
  return { status, matches: matches.sort(sortByTime), approved, pending }
}

export function getCategoryLabel(category: LocationCategory): string {
  switch (category) {
    case 'aula':
      return 'Aula'
    case 'kelas':
      return 'Ruang kelas'
    case 'labtek':
      return 'Labtek / Studio / Lab'
    case 'labtek':
      return 'Labtek / Studio / Lab'
    case 'outdoor':
      return 'Outdoor'
    default:
      return 'Lainnya'
  }
}

export function getStatusLabel(
  status: 'occupied' | 'pending' | 'available',
): string {
  switch (status) {
    case 'occupied':
      return 'Terisi'
    case 'pending':
      return 'Menunggu ACC'
    default:
      return 'Tersedia'
  }
}

export function getApprovalLabel(approval: ApprovalStatus): string {
  switch (approval) {
    case 'approved':
      return 'Disetujui'
    case 'pending':
      return 'Menunggu ACC'
    default:
      return 'Tidak disetujui'
  }
}

export function displayValue(value: string, fallback = '—'): string {
  return value.trim() || fallback
}
