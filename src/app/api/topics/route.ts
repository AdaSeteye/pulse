import { NextResponse } from "next/server";
import { getRecentAnalyses } from "@/lib/supabase";

export async function GET() {
  const analyses = await getRecentAnalyses(20);
  return NextResponse.json(analyses);
}
