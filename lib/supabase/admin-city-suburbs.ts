import type { SupabaseClient } from "@supabase/supabase-js";
import { cities, type City } from "@/lib/admin-city-activity";
import { fetchAllRows } from "./admin-fetch-all";

export async function loadCitySuburbs(sb: SupabaseClient) {
  const byId = new Map<string, { city: City; name: string }>();
  await Promise.all(
    cities.map(async (city) => {
      const { data, error } = await fetchAllRows(() => ({
        async range(from, to) {
          const { data, error } = await sb
            .rpc("get_city_suburbs", { p_city: city.toLowerCase() })
            .select("id,name")
            .order("id")
            .range(from, to);
          if (!error && !Array.isArray(data)) throw new Error("Invalid city suburb response");
          return { data: Array.isArray(data) ? data : null, error };
        },
      }));
      if (error) throw new Error(error.message);
      for (const place of data as { id: number; name: string }[])
        byId.set(String(place.id), { city, name: place.name });
    }),
  );
  return byId;
}
