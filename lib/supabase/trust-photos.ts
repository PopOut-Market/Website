import type { SupabaseClient } from "@supabase/supabase-js";
import { uuidPattern } from "./admin-housing";

type Row = { message_type?: string; image_path?: string | null };

// The service role bypasses bucket policies. Sign only a direct child of the
// authorised conversation, never a URL or an encoded/relative path.
export async function chatPhotos<T extends Row>(db: SupabaseClient, thread: string, rows: T[]) {
  const prefix = thread.toLowerCase() + "/";
  const paths = rows.map(({ image_path: path, message_type }) =>
    uuidPattern.test(thread) &&
    message_type === "image" &&
    typeof path === "string" &&
    path.startsWith(prefix) &&
    /^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/.test(path.slice(prefix.length))
      ? path
      : null,
  );
  const unique = [...new Set(paths.filter((path): path is string => !!path))];
  const urls = new Map<string, string>();
  if (unique.length) {
    const { data, error } = await db.storage.from("chat_images").createSignedUrls(unique, 60);
    if (error || !data) return null;
    for (const item of data) {
      if (item.error || !item.path || !item.signedUrl) return null;
      urls.set(item.path, item.signedUrl);
    }
    if (unique.some((path) => !urls.has(path))) return null;
  }
  return rows.map(({ image_path: _path, ...row }, i) => ({
    ...row,
    photo: urls.get(paths[i] ?? "") ?? null,
  }));
}
