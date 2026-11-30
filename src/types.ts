export type ApprovalStatus = 'approved' | 'pending' | 'rejected'

export type LocationCategory = 'aula' | 'kelas' | 'labtek' | 'outdoor' | 'other'

export type LocationFilter = LocationCategory | 'all'
export type ClassroomBuilding = 'GK1' | 'GK2' | 'E' | 'F' | 'Labtek' | 'Outdoor'

export type AvailabilityStatus = 'occupied' | 'pending' | 'available'

export const FIELD_KEYS = [
  'startDate',
  'endDate',
  'permitType',
  'title',
  'location',
  'organizer',
  'personInCharge',
  'participants',
  'startTime',
  'endTime',
  'approval',
  'approvedRoom',
  'notes',
] as const

export type FieldKey = (typeof FIELD_KEYS)[number]

export type FieldLabels = Record<FieldKey, string>

export type HeaderMap = Partial<
  Record<FieldKey, { index: number; header: string }>
>

export interface Activity {
  id: string
  rowNumber: number
  startDate: string
  endDate: string
  rawStartDate: string
  rawEndDate: string
  permitType: string
  title: string
  location: string
  organizer: string
  personInCharge: string
  participants: string
  startTimeRaw: string
  endTimeRaw: string
  startTimeLabel: string
  endTimeLabel: string
  startMinutes: number | null
  endMinutes: number | null
  approvalRaw: string
  approval: ApprovalStatus
  approvedRoom: string
  notes: string
  categories: LocationCategory[]
  locationSearch: string
  searchIndex: string
  roomTags: string[]
}

export interface RoomDefinition {
  id: string
  name: string
  shortName: string
  building: string
  aliases: string[]
}

export interface RoomAvailability {
  room: RoomDefinition
  status: AvailabilityStatus
  approved: Activity[]
  pending: Activity[]
  primary: Activity | null
}

export interface ParsedSheet {
  activities: Activity[]
  headerMap: HeaderMap
  totalRows: number
  skippedRows: number
  invalidDateRows: number
  parseWarnings: string[]
  missingColumns: FieldKey[]
  dateFormat: 'DMY' | 'MDY'
  ambiguousDates: number
}

export interface SheetDataState {
  activities: Activity[]
  parsed: ParsedSheet | null
  sourceUrl: string
  mode: 'demo' | 'live'
  phase: 'idle' | 'loading' | 'refreshing' | 'success' | 'error' | 'demo'
  error: string | null
  updatedAt: number | null
}

export interface SmartQueryResult {
  date: string | null
  category: LocationFilter | null
  keyword: string
  matchedDateText: string | null
}

export interface RoomGroup {
  label: string
  status: AvailabilityStatus
  activities: Activity[]
  approved: Activity[]
  pending: Activity[]
}
