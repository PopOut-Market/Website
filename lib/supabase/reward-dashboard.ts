import type { SupabaseClient } from "@supabase/supabase-js";
import { fetchAllRows } from "./admin-fetch-all";

export function invitationRows(sb: SupabaseClient) {
  return fetchAllRows(() =>
    sb
      .from("reward_invitations")
      .select(
        "inviter_id, invitee_id, paid, inviter:profiles!inviter_id(nickname), invitee:profiles!invitee_id(nickname)",
      )
      .order("created_at")
      .order("id"),
  );
}

// Match convert_coins_to_voucher. A head count never returns bearer secrets.
export function readyStock(sb: SupabaseClient, product: string, asOf: string) {
  return sb
    .from("reward_vouchers")
    .select("id", { count: "exact", head: true })
    .eq("product_id", product)
    .eq("status", "available")
    .lte("ready_at", asOf)
    .not("in_store_number", "is", null)
    .not("online_number", "is", null)
    .not("card_pin", "is", null);
}

export function claimReceipt(id: number, result: unknown) {
  if (
    result &&
    typeof result === "object" &&
    "claim_id" in result &&
    result.claim_id === id &&
    "changed" in result &&
    "status" in result
  ) {
    if (result.changed === false) return "Already handled";
    if (result.changed === true) {
      if (result.status === "cancelled") return "Reward cancelled · no coins credited";
      if ("credited" in result) {
        if (result.status === "approved" && result.credited === true)
          return "Kept · coins credited";
        if (result.status === "closed_at_cap" && result.credited === false)
          return "Kept · no coins credited";
      }
    }
  }
  throw Error("Reward decision unavailable. Refresh the queue.");
}
