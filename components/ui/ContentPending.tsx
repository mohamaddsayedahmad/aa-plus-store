import Link from "next/link";
import type { SiteSettings } from "@/types";

interface ContentPendingProps {
  settings: SiteSettings | null;
  message: string;
}

/** Customer-safe fallback for pages whose copy has not been added in Studio yet. */
export default function ContentPending({ settings, message }: ContentPendingProps) {
  const waNumber = settings?.storeWhatsAppNumber?.replace(/\D/g, "");

  return (
    <div className="text-sm">
      <p>{message}</p>
      {waNumber ? (
        <a
          href={`https://wa.me/${waNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="not-prose btn btn-primary mt-8"
        >
          Message us on WhatsApp
        </a>
      ) : (
        <Link href="/contact" className="not-prose btn btn-primary mt-8">
          Contact us
        </Link>
      )}
    </div>
  );
}
