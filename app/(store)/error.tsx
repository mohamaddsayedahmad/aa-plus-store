"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AA+] Global error:", error);
  }, [error]);

  const waNumber = (process.env.NEXT_PUBLIC_STORE_WA_NUMBER ?? "").replace(/\D/g, "");

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
      <h1 className="font-display text-3xl md:text-4xl mb-4">Something went wrong.</h1>
      <p className="text-[var(--ink-muted)] mb-10 max-w-md">
        We&apos;re sorry about that. Please try again, or contact us via WhatsApp if the issue persists.
      </p>
      <div className="flex gap-4">
        <button onClick={reset} className="btn btn-primary">
          Try again
        </button>
        <a
          href={waNumber ? `https://wa.me/${waNumber}` : "https://wa.me/"}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline"
        >
          WhatsApp us
        </a>
      </div>
    </div>
  );
}
