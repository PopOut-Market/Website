import type { SupabaseClient } from "@supabase/supabase-js";

export function profilePhotoUrl(client: SupabaseClient, path?: string | null) {
  return path?.trim()
    ? client.storage.from("profile_photos").getPublicUrl(path.trim()).data.publicUrl
    : null;
}
