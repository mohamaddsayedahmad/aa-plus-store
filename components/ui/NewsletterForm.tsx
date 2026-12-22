"use client";

import { useState } from "react";

export default function NewsletterForm() {
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const hp = (form.elements.namedItem("_gotcha") as HTMLInputElement)?.value;
    if (hp) return;

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        form.reset();
        setStatus("success");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return <p className="text-xs text-[var(--ink-muted)]">You&apos;re on the list.</p>;
  }

  return (
    <form onSubmit={handleSubmit} aria-label="Newsletter signup">
      {/* Honeypot */}
      <input name="_gotcha" type="text" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="flex">
        <input
          name="email"
          type="email"
          required
          placeholder="Your email"
          aria-label="Email address for newsletter"
          className="flex-1 bg-transparent border-b border-[var(--line)] text-sm py-2 pr-3 placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--ink)] transition-colors"
        />
        <button
          type="submit"
          className="label text-xs py-2 pl-3 hover:opacity-60 transition-opacity shrink-0 focus-visible:outline-2"
        >
          JOIN
        </button>
      </div>
      {status === "error" && (
        <p className="text-xs text-red-600 mt-1" role="alert">Something went wrong. Try again.</p>
      )}
    </form>
  );
}
