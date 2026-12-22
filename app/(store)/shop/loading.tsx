export default function ShopLoading() {
  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-10 pt-28 pb-20">
      {/* Header skeleton */}
      <div className="mb-8 border-b border-[var(--line)] pb-8">
        <div className="h-10 w-48 bg-[var(--line)] animate-pulse mb-2" />
        <div className="h-3 w-24 bg-[var(--line)] animate-pulse" />
      </div>

      {/* Grid skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-10">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i}>
            <div className="aspect-[4/5] bg-[var(--line)] animate-pulse mb-3" />
            <div className="h-3 w-16 bg-[var(--line)] animate-pulse mb-1.5" />
            <div className="h-4 w-3/4 bg-[var(--line)] animate-pulse mb-2" />
            <div className="h-3 w-1/2 bg-[var(--line)] animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
