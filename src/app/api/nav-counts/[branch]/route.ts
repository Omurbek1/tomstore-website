import { NextResponse } from "next/server";
import { getNavCounts } from "@lib/navCounts";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Счётчики разделов меню для выбранного магазина (не основного). */
export async function GET(_request: Request, { params }: { params: Promise<{ branch: string }> }) {
  const { branch } = await params;
  if (!UUID.test(branch)) return NextResponse.json({ error: "branch" }, { status: 400 });
  return NextResponse.json(await getNavCounts(undefined, branch), {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=3600" },
  });
}
