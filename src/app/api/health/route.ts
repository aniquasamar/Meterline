
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const { count, error } = await supabaseAdmin
    .from("providers")
    .select("id", { count: "exact", head: true });

  if (error) {
    console.error("Supabase query failed:", error);

    return NextResponse.json(
      { success: false, message: "Database query failed" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message: "Supabase connection successful!",
    providersCount: count,
  });
}
