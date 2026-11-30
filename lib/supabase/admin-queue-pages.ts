import { getAdminAuthBrowserClient } from "./admin-auth-browser-client";
export async function allPages<T>(name: string) {
  const db = getAdminAuthBrowserClient(),
    rows: T[] = [];
  for (let offset = 0; ; offset += 50) {
    const r = await db.rpc(name, { p_offset: offset, p_limit: 50 });
    if (r.error) throw Error(r.error.message);
    const batch = r.data as T[];
    rows.push(...batch);
    if (batch.length < 50) return rows;
  }
}
