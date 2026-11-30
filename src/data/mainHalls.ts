import type { RoomDefinition } from '../types'

export const MAIN_HALLS: RoomDefinition[] = [
  {
    id: 'aula-c',
    name: 'Aula Gedung C',
    shortName: 'Aula C',
    building: 'Gedung C',
    aliases: ['aula c', 'aula gedung c', 'auditorium c', 'auditorium gedung c'],
  },
  {
    id: 'aula-e',
    name: 'Aula Gedung E',
    shortName: 'Aula E',
    building: 'Gedung E',
    aliases: ['aula e', 'aula gedung e', 'auditorium e', 'auditorium gedung e'],
  },
  {
    id: 'aula-f',
    name: 'Aula Gedung F',
    shortName: 'Aula F',
    building: 'Gedung F',
    aliases: ['aula f', 'aula gedung f', 'auditorium f', 'auditorium gedung f'],
  },
  {
    id: 'aula-gku1',
    name: 'Aula GKU 1',
    shortName: 'GKU 1',
    building: 'Gedung GKU',
    aliases: [
      'aula gku 1',
      'aula gku1',
      'auditorium gku 1',
      'gku 1',
      'gku1',
    ],
  },
  {
    id: 'aula-gku2',
    name: 'Aula GKU 2',
    shortName: 'Aula GKU 2',
    building: 'Gedung GKU',
    aliases: ['aula gku 2', 'aula gku2', 'gku 2 aula', 'gku2 aula', 'auditorium gku 2'],
  },
  {
    id: 'gsg',
    name: 'Gedung Serba Guna (GSG)',
    shortName: 'GSG',
    building: 'Gedung Serba Guna',
    aliases: ['gsg', 'gedung serba guna', 'gedung serbaguna'],
  },
]

export const CATEGORY_OPTIONS = [
  { value: 'all', label: 'Semua lokasi' },
  { value: 'aula', label: 'Khusus aula' },
  { value: 'kelas', label: 'Ruang kelas' },
  { value: 'labtek', label: 'Labtek / Studio / Lab' },
  { value: 'outdoor', label: 'Outdoor / pelataran' },
] as const
