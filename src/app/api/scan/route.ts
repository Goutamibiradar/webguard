import { NextResponse } from "next/server";
import { analyzeWebsite } from "@/lib/analyzer";
import { saveScan } from "@/lib/store";
import { validateAndNormalizeUrl } from "@/lib/url-validator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/scan
 * Validates a target URL, fetches HTTP security headers server-side (no CORS issues),
 * runs deterministic demo permission & script analysis, stores the report, and returns it.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const rawUrl =
    typeof body === "object" && body !== null && "url" in body
      ? String((body as { url: unknown }).url ?? "")
      : "";

  const validation = validateAndNormalizeUrl(rawUrl);
  if (!validation.valid || !validation.normalizedUrl || !validation.hostname) {
    return NextResponse.json(
      { error: validation.error || "Please provide a valid website URL." },
      { status: 400 }
    );
  }

  try {
    const report = await analyzeWebsite(validation.normalizedUrl, validation.hostname);
    saveScan(report);
    return NextResponse.json(report, { status: 200 });
  } catch (err) {
    console.error("WebGuard scan error:", err);
    return NextResponse.json(
      { error: "Unable to complete website analysis. Please try again." },
      { status: 500 }
    );
  }
}
