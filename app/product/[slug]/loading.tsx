export default function ProductLoading() {
  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-10 pt-24 pb-20">
      <div className="h-3 w-48 bg-[var(--line)] animate-pulse mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="aspect-[4/5] bg-[var(--line)] animate-pulse" />
        <div className="space-y-4">
          <div className="h-3 w-24 bg-[var(--line)] animate-pulse" />
          <div className="h-10 w-3/4 bg-[var(--line)] animate-pulse" />
          <div className="h-6 w-40 bg-[var(--line)] animate-pulse" />
          <div className="h-px w-full bg-[var(--line)] mt-4" />
          <div className="h-3 w-16 bg-[var(--line)] animate-pulse mt-6" />
          <div className="flex gap-2 mt-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-8 h-8 rounded-full bg-[var(--line)] animate-pulse" />
            ))}
          </div>
          <div className="h-3 w-16 bg-[var(--line)] animate-pulse mt-6" />
          <div className="flex gap-2">
            {["S", "M", "L", "XL"].map((s) => (
              <div key={s} className="w-12 h-12 bg-[var(--line)] animate-pulse" />
            ))}
          </div>
          <div className="h-12 w-full bg-[var(--line)] animate-pulse mt-4" />
        </div>
      </div>
    </div>
  );
}
