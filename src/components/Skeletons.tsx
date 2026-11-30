export function MainHallSkeleton() {
  return (
    <div className="surface-card min-h-[254px] p-4 sm:p-5" aria-hidden="true">
      <div className="flex items-start justify-between gap-3">
        <div className="flex gap-2.5">
          <div className="skeleton h-9 w-9 rounded-xl" />
          <div className="space-y-1.5">
            <div className="skeleton h-2 w-14 rounded" />
            <div className="skeleton h-4 w-24 rounded" />
            <div className="skeleton h-2 w-12 rounded" />
          </div>
        </div>
        <div className="skeleton h-6 w-20 rounded-full" />
      </div>
      <div className="mt-4 space-y-2 border-t border-line pt-4">
        <div className="skeleton h-2 w-20 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-4/5 rounded" />
        <div className="skeleton mt-3 h-3 w-32 rounded" />
        <div className="skeleton h-3 w-24 rounded" />
      </div>
    </div>
  )
}
