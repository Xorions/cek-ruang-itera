import { useCallback, useDeferredValue, useMemo, useState } from 'react'
import type { ClassroomBuilding, LocationFilter, SmartQueryResult } from './types'
import { useSheetData } from './hooks/useSheetData'
import { MAIN_HALLS } from './data/mainHalls'
import {
  getRoomAvailability,
  isActivityActiveOnDate,
  matchesCategory,
  matchesKeyword,
  sortByTime,
} from './lib/activity'
import {
  dayDifference,
  formatIsoCompact,
  formatIsoLong,
  relativeDayLabel,
  todayJakarta,
} from './lib/dates'
import { parseSmartQuery } from './lib/smartSearch'
import { Header } from './components/Header'
import { DataBanner } from './components/DataBanner'
import { Hero } from './components/Hero'
import { FilterBar } from './components/FilterBar'
import { HallCard } from './components/HallCard'
import { ClassCheckPanel } from './components/ClassCheckPanel'
import { ActivityList } from './components/ActivityList'
import { GuideSection, Footer } from './components/GuideAndFooter'
import { ClassRoomDialog } from './components/ClassRoomDialog'
import { ErrorState, LoadingState } from './components/PageStates'
import { StatusBadge } from './components/StatusBadge'

function HallLegend() {
  return (
    <div
      className="flex flex-wrap items-center gap-x-3.5 gap-y-2 rounded-xl border border-line bg-white/80 px-3 py-2"
      aria-label="Legenda status ruang"
    >
      <StatusBadge status="available" />
      <StatusBadge status="pending" />
      <StatusBadge status="occupied" />
    </div>
  )
}

export default function App() {
  const data = useSheetData()
  const [today] = useState(todayJakarta)
  const [selectedDate, setSelectedDate] = useState(today)
  const [category, setCategory] = useState<LocationFilter>('all')
  const [keyword, setKeyword] = useState('')
  const deferredKeyword = useDeferredValue(keyword)
  const [smartInput, setSmartInput] = useState('')
  const [interpretation, setInterpretation] = useState<SmartQueryResult | null>(null)
  const [classRoomOpen, setClassRoomOpen] = useState(false)
  const [classBuilding, setClassBuilding] = useState<ClassroomBuilding>('GK2')

  const dateActivities = useMemo(
    () =>
      data.activities.filter((activity) =>
        isActivityActiveOnDate(activity, selectedDate),
      ),
    [data.activities, selectedDate],
  )

  const filteredActivities = useMemo(
    () =>
      dateActivities
        .filter((activity) => matchesCategory(activity, category))
        .filter((activity) => matchesKeyword(activity, deferredKeyword))
        .sort(sortByTime),
    [category, dateActivities, deferredKeyword],
  )

  const hallAvailabilities = useMemo(
    () => MAIN_HALLS.map((room) => getRoomAvailability(room, dateActivities)),
    [dateActivities],
  )

  const availableHallCount = hallAvailabilities.filter(
    (availability) => availability.status === 'available',
  ).length
  const pendingActivityCount = dateActivities.filter(
    (activity) => activity.approval === 'pending',
  ).length
  const classActivityCount = dateActivities.filter((activity) =>
    activity.categories.some((category) => ['kelas', 'labtek', 'outdoor'].includes(category)),
  ).length

  const isInitialLoading = data.phase === 'loading' && data.activities.length === 0
  const isInitialError = data.phase === 'error' && data.activities.length === 0
  const hasFilters = selectedDate !== today || category !== 'all' || keyword.trim().length > 0
  const dateOffset = dayDifference(today, selectedDate)
  const selectedDateRelative =
    relativeDayLabel(selectedDate, today) ||
    (dateOffset > 0 ? `H+${dateOffset}` : dateOffset < 0 ? `H${dateOffset}` : '')

  const applySmartSearch = useCallback(
    (value: string) => {
      const result = parseSmartQuery(value, { baseDate: selectedDate, today })
      setSmartInput(value)
      setInterpretation(result)
      if (result.date) setSelectedDate(result.date)
      setCategory(result.category ?? 'all')
      setKeyword(result.keyword)
    },
    [selectedDate, today],
  )

  const handleSmartInputChange = useCallback((value: string) => {
    setSmartInput(value)
    setInterpretation(null)
  }, [])

  const clearSmartSearch = useCallback(() => {
    setSmartInput('')
    setInterpretation(null)
    setKeyword('')
    setCategory('all')
  }, [])

  const resetFilters = useCallback(() => {
    setSelectedDate(today)
    setCategory('all')
    setKeyword('')
    setSmartInput('')
    setInterpretation(null)
  }, [today])

  const handleDateChange = useCallback((date: string) => {
    setSelectedDate(date)
    setSmartInput('')
    setInterpretation(null)
  }, [])

  const handleCategoryChange = useCallback((nextCategory: LocationFilter) => {
    setCategory(nextCategory)
    setSmartInput('')
    setInterpretation(null)
  }, [])

  const handleKeywordChange = useCallback((value: string) => {
    setKeyword(value)
    setSmartInput('')
    setInterpretation(null)
  }, [])

  const openClassRoom = useCallback((building: ClassroomBuilding) => {
    setClassBuilding(building)
    setClassRoomOpen(true)
  }, [])

  return (
    <div id="top" className="flex min-h-dvh flex-col">
      <Header
        mode={data.mode}
        phase={data.phase}
        isBusy={data.isBusy}
        updatedAt={data.updatedAt}
        onRefresh={data.refresh}
      />

      {!isInitialLoading && !isInitialError ? (
        <div className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 sm:pt-5 lg:px-8">
          <DataBanner
            mode={data.mode}
            error={data.error}
            hasData={data.activities.length > 0}
            updatedAt={data.updatedAt}
            onRetry={data.refresh}
          />
        </div>
      ) : null}

      {isInitialLoading ? <LoadingState /> : null}

      {isInitialError ? (
        <ErrorState
          error={data.error ?? 'Terjadi kesalahan saat memuat sumber data.'}
          sourceUrl={data.sourceUrl}
          onRetry={data.refresh}
        />
      ) : null}

      {!isInitialLoading && !isInitialError ? (
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-2 sm:px-6 lg:px-8">
          <Hero
            selectedDate={selectedDate}
            dateActivitiesCount={dateActivities.length}
            pendingCount={pendingActivityCount}
            availableHalls={availableHallCount}
            totalHalls={MAIN_HALLS.length}
            mode={data.mode}
            rowCount={data.parsed?.totalRows ?? data.activities.length}
            updatedAt={data.updatedAt}
            searchValue={smartInput}
            interpretation={interpretation}
            onSearchChange={handleSmartInputChange}
            onSearchSubmit={() => applySmartSearch(smartInput)}
            onClearSearch={clearSmartSearch}
            onQuickSearch={applySmartSearch}
          />

          <section id="aula" className="scroll-mt-24 pt-1 sm:pt-2" aria-labelledby="hall-section-title">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand">
                    Aula utama
                  </p>
                  <span className="text-[10px] font-semibold text-faint">
                    · {formatIsoCompact(selectedDate)}
                  </span>
                  {selectedDateRelative ? (
                    <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-brand">
                      {selectedDateRelative}
                    </span>
                  ) : null}
                </div>
                <h2
                  id="hall-section-title"
                  className="mt-1 text-[1.7rem] font-extrabold tracking-[-0.045em] text-ink sm:text-[2rem]"
                >
                  Status aula utama ITERA
                </h2>
                <p className="mt-1 text-xs leading-5 text-muted">
                  {availableHallCount} dari {MAIN_HALLS.length} aula tercatat tersedia pada{' '}
                  {formatIsoLong(selectedDate)}.
                </p>
              </div>
              <HallLegend />
            </div>

            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
              {hallAvailabilities.map((availability) => (
                <HallCard key={availability.room.id} availability={availability} />
              ))}
            </div>

            <ClassCheckPanel
              onOpen={openClassRoom}
              classActivityCount={classActivityCount}
            />
          </section>

          <section
            id="pengajuan"
            className="mt-10 scroll-mt-24 sm:mt-12"
            aria-labelledby="activity-section-title"
          >
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand">
                  Agenda & perizinan
                </p>
                <h2
                  id="activity-section-title"
                  className="mt-1 text-[1.7rem] font-extrabold tracking-[-0.045em] text-ink sm:text-[2rem]"
                >
                  Pengajuan & kegiatan
                </h2>
                <p className="mt-1 max-w-2xl text-xs leading-5 text-muted">
                  Semua pengajuan yang aktif pada tanggal ini, termasuk yang masih
                  menunggu atau tidak disetujui.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openClassRoom('GK2')}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-[11px] font-bold text-muted transition hover:border-brand/25 hover:text-brand"
                >
                  Cek Ruangan & Area
                </button>
              </div>
            </div>

            <FilterBar
              selectedDate={selectedDate}
              category={category}
              keyword={keyword}
              onDateChange={handleDateChange}
              onCategoryChange={handleCategoryChange}
              onKeywordChange={handleKeywordChange}
              onReset={resetFilters}
            />

            <div className="mt-5">
              <ActivityList
                activities={filteredActivities}
                totalCount={dateActivities.length}
                hasFilters={hasFilters}
                onReset={resetFilters}
              />
            </div>
          </section>

          <GuideSection />

          <Footer sourceUrl={data.sourceUrl} mode={data.mode} />
        </main>
      ) : null}

      <ClassRoomDialog
        open={classRoomOpen}
        date={selectedDate}
        building={classBuilding}
        activities={dateActivities}
        onClose={() => setClassRoomOpen(false)}
        onDateChange={handleDateChange}
        onBuildingChange={setClassBuilding}
      />
    </div>
  )
}
