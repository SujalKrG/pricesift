export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-[#131313] px-6 pb-20 pt-28 md:px-12">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-10 h-10 w-56 animate-pulse rounded-lg bg-[#2a2a2a]" />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="rounded-xl border border-[#424754]/20 bg-[#1c1b1b] p-6">
              <div className="mb-6 aspect-square animate-pulse rounded-lg bg-[#2a2a2a]" />
              <div className="mb-3 h-6 w-2/3 animate-pulse rounded bg-[#2a2a2a]" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-[#2a2a2a]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}