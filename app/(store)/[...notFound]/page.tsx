import { notFound } from "next/navigation";

// Unmatched URLs land here so the storefront 404 (app/(store)/not-found.tsx)
// renders inside the store layout. /studio, /api and metadata routes are more
// specific and are matched before this catch-all.
export default function CatchAllNotFound() {
  notFound();
}
