import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { safeRedirectPath } from "@/lib/safeRedirect";

// Disables draft mode and sends the user back to the storefront.
// The Sanity Presentation tool's exit button calls this route.
export async function GET(request: Request) {
  const draft = await draftMode();
  draft.disable();
  const { searchParams } = new URL(request.url);
  redirect(safeRedirectPath(searchParams.get("redirect")));
}
