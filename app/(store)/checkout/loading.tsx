export default function CheckoutLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <span className="sr-only">Loading…</span>
      <div className="w-6 h-6 border border-[var(--ink)] border-t-transparent rounded-full animate-spin" aria-hidden />
    </div>
  );
}
