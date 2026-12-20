import { randomBytes } from "crypto";
import { supabaseAdmin } from "./supabase";
import { PUBLIC_ID } from "./lead";
import type { Snapshot } from "./report";

export const newPublicId = () => randomBytes(8).toString("base64url").slice(0, 10);

/** Reads only the public snapshot. Leads live in another table and are never joined. */
export async function getSnapshot(publicId: string): Promise<Snapshot | null> {
  if (!PUBLIC_ID.test(publicId)) return null;
  const { data, error } = await supabaseAdmin.from("reports").select("snapshot").eq("public_id", publicId).maybeSingle();
  if (error || !data) return null;
  return data.snapshot as Snapshot;
}
