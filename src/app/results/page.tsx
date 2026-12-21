import { redirect } from "next/navigation";
import { getAllScans } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function ResultsIndexPage() {
  const scans = getAllScans();
  if (scans.length > 0) {
    redirect(`/results/${encodeURIComponent(scans[0].id)}`);
  }
  redirect("/analyze");
}
