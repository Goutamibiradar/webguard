import { NextResponse } from "next/server";
import { computeDashboardStats, getAllScans } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/scans
 * Returns all stored scans along with aggregated dashboard metrics and chart series.
 */
export async function GET() {
  const scans = getAllScans();
  const stats = computeDashboardStats(scans);
  return NextResponse.json({ scans, stats }, { status: 200 });
}
