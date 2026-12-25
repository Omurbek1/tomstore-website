import { NextResponse } from "next/server";
import { getNavCounts } from "@lib/navCounts";

export const revalidate = 3600;

/** Счётчики разделов меню: пустые разделы меню не показывает. */
export async function GET() {
  return NextResponse.json(await getNavCounts(), {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
  });
}
