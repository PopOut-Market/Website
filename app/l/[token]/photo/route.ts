import {
  fallbackShareImageUrl,
  fetchSharePreview,
  isHousingShareToken,
} from "@/lib/share-link/preview";
import { getPublicHousingPhotoPath } from "@/lib/supabase/public-housing";
import { getSharePreviewSupabaseClient } from "@/lib/supabase/share-preview-client";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Messengers may fetch the thumbnail long after fetching its HTML. Keep the
// OG URL stable and sign only the current, anonymously visible cover on demand.
// `?i=<n>` signs the listing's n-th photo instead, for the listing page's gallery;
// the storage paths stay on the server either way.
export async function GET(request: Request, context: { params: Promise<{ token: string }> }) {
  const token = (await context.params).token.toLowerCase();
  const index = Number(new URL(request.url).searchParams.get("i") ?? "0");
  let url = fallbackShareImageUrl();
  let path: string | null = null;
  if (isHousingShareToken(token)) {
    if (Number.isSafeInteger(index) && index > 0) {
      path = await getPublicHousingPhotoPath(token.slice(2), index);
    } else {
      const preview = await fetchSharePreview(token);
      path = preview?.kind === "housing" ? preview.photoPath : null;
    }
  }
  if (path) {
    const { data } = await getSharePreviewSupabaseClient()
      .storage.from("housing_upload_images")
      .createSignedUrl(path, 60);
    if (data?.signedUrl) url = data.signedUrl;
  }
  return NextResponse.redirect(url, {
    status: 302,
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" },
  });
}
