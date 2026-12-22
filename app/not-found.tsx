import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
      <p className="label text-[var(--ink-muted)] mb-6">404</p>
      <h1 className="font-display text-4xl md:text-5xl mb-4">
        This piece may have sold out or moved.
      </h1>
      <p className="text-[var(--ink-muted)] mb-10 max-w-md">
        The page you&apos;re looking for doesn&apos;t exist or has been removed.
      </p>
      <Link href="/shop" className="btn btn-primary">
        Back to shop
      </Link>
    </div>
  );
}
