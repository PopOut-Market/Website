import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/admin-server-auth";
import { uuidPattern } from "@/lib/supabase/admin-housing";

export async function GET(req: Request) {
  const actor = await requireAdmin(req);
  if (actor instanceof NextResponse) return actor;
  const q = new URL(req.url).searchParams,
    id = q.get("subject") || "",
    thread = q.get("thread"),
    offset = Number(q.get("offset") || 0);
  if (
    !uuidPattern.test(id) ||
    (thread && !uuidPattern.test(thread)) ||
    !Number.isSafeInteger(offset) ||
    offset < 0
  )
    return NextResponse.json({ error: "Invalid chat request" }, { status: 400 });
  const db = createClient(
    (process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)!,
    (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY)!,
    { auth: { persistSession: false } },
  );
  const rooms = db
    .from("conversations")
    .select("id,post_id,created_at")
    .or("buyer_id.eq." + id + ",seller_id.eq." + id);
  const r = thread
    ? await rooms.eq("id", thread)
    : await rooms
        .order("created_at", { ascending: false })
        .order("id")
        .range(offset, offset + 49);
  if (r.error) return NextResponse.json({ error: "Unable to read chats" }, { status: 500 });
  if (!thread)
    return NextResponse.json(r.data, { headers: { "Cache-Control": "private, no-store" } });
  if (!r.data.length) return NextResponse.json({ error: "Chat unavailable" }, { status: 404 });
  const m = await db
    .from("messages")
    .select(
      "id,sender_id,message_type,content,image_path,created_at,author:profiles!messages_sender_id_fkey(nickname)",
    )
    .eq("conversation_id", thread)
    .order("created_at")
    .order("id")
    .range(offset, offset + 49);
  if (m.error) return NextResponse.json({ error: "Unable to read messages" }, { status: 500 });
  const paths = m.data.flatMap((x) =>
    x.message_type === "image" && x.image_path?.startsWith(thread + "/") ? [x.image_path] : [],
  );
  const signed = paths.length
    ? await db.storage.from("chat_images").createSignedUrls(paths, 60)
    : null;
  if (signed?.error || signed?.data?.some((item) => item.error || !item.signedUrl))
    return NextResponse.json({ error: "Unable to load photos" }, { status: 502 });
  const urls = new Map(signed?.data?.map((x) => [x.path, x.signedUrl]));
  return NextResponse.json(
    m.data.map(({ image_path, author, ...msg }) => ({
      ...msg,
      nickname: (Array.isArray(author) ? author[0] : author)?.nickname,
      photo: urls.get(image_path) || null,
    })),
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
