"use client";
import { useState } from "react";
import { PhotoQueue } from "@/components/admin/content-review/photo-queue";
import { AccessEnded } from "@/components/admin/content-review/shared";
import { ACCESS_ENDED_MESSAGE } from "@/lib/supabase/admin-content-review";
export default function Photos() {
  const [ended, setEnded] = useState(false);
  return ended ? (
    <AccessEnded message={ACCESS_ENDED_MESSAGE} />
  ) : (
    <PhotoQueue onAccessEnded={() => setEnded(true)} />
  );
}
