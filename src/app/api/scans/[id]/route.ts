import { NextResponse } from "next/server";
import { deleteScanById, getScanById } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/scans/[id]
 * Retrieves a single scan report by its unique identifier.
 */
export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid scan ID." }, { status: 400 });
  }

  const scan = getScanById(id);
  if (!scan) {
    return NextResponse.json({ error: "Scan report not found." }, { status: 404 });
  }

  return NextResponse.json(scan, { status: 200 });
}

/**
 * DELETE /api/scans/[id]
 * Deletes a scan report from history.
 */
export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const deleted = deleteScanById(id);
  if (!deleted) {
    return NextResponse.json({ error: "Scan report not found." }, { status: 404 });
  }
  return NextResponse.json({ success: true, id }, { status: 200 });
}
