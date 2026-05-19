export function StatCardSkeleton() {
  return (
    <div className="app-card min-h-[5.5rem]">
      <div className="card-body gap-2 p-4">
        <div className="skeleton h-3 w-24" />
        <div className="skeleton h-7 w-20" />
        <div className="skeleton h-2 w-16" />
      </div>
    </div>
  );
}

export function ConcertCardSkeleton() {
  return (
    <div className="app-card min-h-[14rem]">
      <div className="card-body gap-3 p-5">
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton h-4 w-1/2" />
        <div className="skeleton h-3 w-full" />
        <div className="grid grid-cols-3 gap-2 pt-2">
          <div className="skeleton h-12 w-full" />
          <div className="skeleton h-12 w-full" />
          <div className="skeleton h-12 w-full" />
        </div>
      </div>
    </div>
  );
}

export function ChartCardSkeleton() {
  return (
    <div className="app-card min-h-[22rem]">
      <div className="card-body">
        <div className="skeleton mb-4 h-5 w-40" />
        <div className="skeleton h-[240px] w-full" />
      </div>
    </div>
  );
}
