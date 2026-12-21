"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  Lightbulb,
  ScanSearch,
  LayoutDashboard,
  Shield,
  FileJson,
  Code2,
  ExternalLink,
  Copy,
  Download,
  Check,
  AlertTriangle,
  Info,
  Loader2,
  Clock,
} from "lucide-react";
import type { ScanReport } from "@/lib/types";
import { RiskGauge } from "@/components/RiskGauge";
import { PermissionIcon } from "@/components/PermissionIcon";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ResultsPage({ params }: PageProps) {
  const { id } = use(params);
  const [report, setReport] = useState<ScanReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadReport() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/scans/${encodeURIComponent(id)}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          throw new Error(
            res.status === 404
              ? "Scan report not found. It may have been deleted or expired."
              : "Failed to load scan report."
          );
        }
        const data: ScanReport = await res.json();
        if (active) setReport(data);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load report.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadReport();
    return () => {
      active = false;
    };
  }, [id]);

  function handleCopySummary() {
    if (!report) return;
    const requested = report.permissions
      .filter((p) => p.requested)
      .map((p) => p.label)
      .join(", ");
    const presentCount = report.securityHeaders.filter((h) => h.present).length;

    const text = [
      `WebGuard Privacy Report — ${report.hostname}`,
      `URL: ${report.url}`,
      `Risk Score: ${report.riskScore}/100 (${report.riskLevel} Risk)`,
      `Requested Permissions (Demo): ${requested || "None"}`,
      `Security Headers Present: ${presentCount}/${report.securityHeaders.length}`,
      `AI Insight: ${report.aiInsight}`,
    ].join("\n");

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function handleDownloadJson() {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `webguard-${report.hostname}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-24 text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-cyan-400" />
        <p className="mt-4 text-sm text-slate-400">Loading WebGuard privacy report...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="glass-card rounded-3xl p-8">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-400" />
          <h1 className="mt-4 text-xl font-bold text-white">Report Unavailable</h1>
          <p className="mt-2 text-sm text-slate-400">{error}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/analyze"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950"
            >
              <ScanSearch className="h-4 w-4" />
              Scan a Website
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/50 px-5 py-2.5 text-sm font-semibold text-slate-200"
            >
              <LayoutDashboard className="h-4 w-4" />
              View Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const presentHeadersCount = report.securityHeaders.filter((h) => h.present).length;
  const requestedPermsCount = report.permissions.filter((p) => p.requested).length;
  const scannedDate = new Date(report.scannedAt).toLocaleString();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-7">
      {/* Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
              <Sparkles className="h-3 w-3" />
              Demo Analysis
            </span>
            {report.dataSource === "fallback-mock" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                <Info className="h-3 w-3" />
                Fallback Headers
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              {scannedDate}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white break-all">
            {report.hostname}
          </h1>
          <a
            href={report.finalUrl || report.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1.5 text-xs sm:text-sm font-mono text-cyan-400 hover:text-cyan-300 break-all"
          >
            <span>{report.finalUrl || report.url}</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </a>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/60 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/40 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Summary
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/60 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/40 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <Link
            href="/analyze"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:brightness-110 transition-all"
          >
            <ScanSearch className="h-3.5 w-3.5" />
            Scan Another
          </Link>
        </div>
      </div>

      {/* Fetch Note */}
      <div className="flex items-start gap-2.5 rounded-xl border border-cyan-500/20 bg-cyan-500/6 px-4 py-3 text-xs text-slate-300">
        <Info className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
        <p>{report.fetchNote}</p>
      </div>

      {/* Main Summary Row: Risk Gauge + AI Insight */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Gauge Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl p-6 sm:p-8 lg:col-span-5 flex flex-col items-center justify-center"
        >
          <RiskGauge score={report.riskScore} level={report.riskLevel} />

          <div className="mt-6 w-full grid grid-cols-3 gap-2.5 pt-5 border-t border-slate-800/80 text-center">
            <div className="rounded-xl bg-slate-900/55 p-2.5 border border-slate-800">
              <p className="text-base font-bold text-white tabular-nums">
                +{report.scoreBreakdown.permissionsPoints}
              </p>
              <p className="text-[10px] text-slate-400">Permissions</p>
            </div>
            <div className="rounded-xl bg-slate-900/55 p-2.5 border border-slate-800">
              <p className="text-base font-bold text-white tabular-nums">
                +{report.scoreBreakdown.headersPoints}
              </p>
              <p className="text-[10px] text-slate-400">Missing Headers</p>
            </div>
            <div className="rounded-xl bg-slate-900/55 p-2.5 border border-slate-800">
              <p className="text-base font-bold text-cyan-300 tabular-nums">
                {presentHeadersCount}/6
              </p>
              <p className="text-[10px] text-slate-400">Headers OK</p>
            </div>
          </div>

          {report.scoreBreakdown.httpsPenaltyApplied && (
            <p className="mt-3 text-center text-[11px] font-medium text-red-300">
              * Minimum High Risk applied because HTTPS is missing.
            </p>
          )}
          {report.scoreBreakdown.rawTotal > 100 && (
            <p className="mt-2 text-center text-[11px] text-slate-400">
              Raw weighted score: {report.scoreBreakdown.rawTotal} (capped at 100)
            </p>
          )}
        </motion.div>

        {/* AI Insight Card + Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="lg:col-span-7 flex flex-col gap-6"
        >
          <div className="glass-card rounded-3xl p-6 sm:p-8 flex-1 border-cyan-400/25">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border border-cyan-400/35">
                  <Sparkles className="h-5 w-5 text-cyan-300" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">AI Insight</h2>
                  <p className="text-xs text-slate-400">
                    Plain-language privacy &amp; security risk summary
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                Generated
              </span>
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-slate-200">
              {report.aiInsight}
            </p>

            {/* Quick Metadata */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 border-t border-slate-800/80 text-xs">
              <div>
                <p className="text-slate-500">HTTP Status</p>
                <p className="mt-0.5 font-semibold text-slate-200 tabular-nums">
                  {report.httpStatus ?? "Simulated"}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Permissions Flagged</p>
                <p className="mt-0.5 font-semibold text-slate-200 tabular-nums">
                  {requestedPermsCount} of 4
                </p>
              </div>
              <div>
                <p className="text-slate-500">External Scripts</p>
                <p className="mt-0.5 font-semibold text-slate-200 tabular-nums">
                  {report.externalScriptCount} detected
                </p>
              </div>
              <div>
                <p className="text-slate-500">Scan Time</p>
                <p className="mt-0.5 font-semibold text-slate-200 tabular-nums">
                  {report.durationMs} ms
                </p>
              </div>
            </div>
          </div>

          {/* Risk Scale Legend */}
          <div className="glass-card rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-slate-300">Risk Scale:</span>
            <div className="flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                Low (0–30)
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                Medium (31–60)
              </span>
              <span className="inline-flex items-center gap-1.5 text-red-300">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                High (61+)
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Detected Permissions Table */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass-card rounded-3xl p-6 sm:p-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
          <div>
            <h2 className="text-xl font-bold text-white">Detected Permissions</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Sensitive browser capabilities evaluated during deterministic demo analysis
            </p>
          </div>
          <span className="self-start sm:self-auto rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold text-cyan-300">
            Demo Analysis • Hash-Seeded
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-4 font-semibold">Permission</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Score Impact</th>
                <th className="py-3 pl-4 font-semibold">Plain-Language Explanation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {report.permissions.map((perm) => (
                <tr key={perm.key} className="hover:bg-slate-800/25 transition-colors">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                          perm.requested
                            ? "border-amber-400/35 bg-amber-500/12 text-amber-300"
                            : "border-slate-700/80 bg-slate-900/60 text-slate-400"
                        }`}
                      >
                        <PermissionIcon permission={perm.key} className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-white">{perm.label}</p>
                        <p className="text-[11px] text-slate-500">{perm.triggerSource}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    {perm.requested ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/12 px-2.5 py-1 text-xs font-semibold text-amber-300">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Requested
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Not Requested
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4 font-mono text-sm tabular-nums">
                    {perm.requested ? (
                      <span className="font-bold text-red-300">+{perm.riskWeight}</span>
                    ) : (
                      <span className="text-slate-500">0</span>
                    )}
                  </td>
                  <td className="py-4 pl-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {perm.explanation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.section>

      {/* Security Headers Checklist & Recommendations */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Security Headers */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-3xl p-6 sm:p-8 lg:col-span-7"
        >
          <div className="flex items-center gap-2.5 mb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/12 text-cyan-300">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Security Headers Checklist</h2>
              <p className="text-xs text-slate-400">
                {presentHeadersCount} of {report.securityHeaders.length} recommended
                headers present (+10 risk per missing header)
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {report.securityHeaders.map((header) => (
              <div
                key={header.key}
                className={`rounded-2xl border p-4 transition-colors ${
                  header.present
                    ? "border-emerald-500/25 bg-emerald-500/6"
                    : "border-red-500/25 bg-red-500/6"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {header.present ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                    ) : (
                      <XCircle className="h-5 w-5 shrink-0 text-red-400" />
                    )}
                    <div>
                      <p className="text-sm font-bold text-white">{header.name}</p>
                      <p className="text-[11px] font-mono text-slate-400">
                        {header.headerName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {!header.present && (
                      <span className="font-mono text-xs font-semibold text-red-300">
                        +{header.riskWeight}
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                        header.present
                          ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-300"
                          : "border-red-400/35 bg-red-500/15 text-red-300"
                      }`}
                    >
                      {header.present ? "Present" : "Missing"}
                    </span>
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-300 pl-7">
                  {header.explanation}
                </p>

                {header.value && (
                  <p className="mt-2 ml-7 truncate rounded-lg bg-slate-950/60 px-2.5 py-1.5 font-mono text-[11px] text-cyan-200/80 border border-slate-800/80">
                    {header.value}
                  </p>
                )}
              </div>
            ))}
          </div>
        </motion.section>

        {/* Recommendations & Manifest/Scripts Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* Safety Recommendations */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.06 }}
            className="glass-card rounded-3xl p-6 sm:p-8"
          >
            <div className="flex items-center gap-2.5 mb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/12 text-emerald-300">
                <Lightbulb className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Safety Recommendations</h2>
                <p className="text-xs text-slate-400">
                  Practical steps to protect your privacy
                </p>
              </div>
            </div>

            <ul className="space-y-3">
              {report.recommendations.map((tip, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-900/45 p-3.5 text-xs sm:text-sm text-slate-200 leading-relaxed"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-[11px] font-bold text-emerald-300 border border-emerald-400/30">
                    {idx + 1}
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </motion.section>

          {/* Web Manifest Summary */}
          <section className="glass-card rounded-3xl p-6">
            <div className="flex items-center gap-2.5 mb-3">
              <FileJson className="h-5 w-5 text-cyan-400" />
              <h3 className="text-base font-bold text-white">Web App Manifest</h3>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-slate-800/70 pb-2">
                <span className="text-slate-400">Manifest Detected</span>
                <span
                  className={`font-semibold ${
                    report.manifest.detected ? "text-cyan-300" : "text-slate-400"
                  }`}
                >
                  {report.manifest.detected ? "Yes" : "No"}
                </span>
              </div>
              {report.manifest.displayMode && (
                <div className="flex items-center justify-between border-b border-slate-800/70 pb-2">
                  <span className="text-slate-400">Display Mode</span>
                  <span className="font-mono text-slate-200">
                    {report.manifest.displayMode}
                  </span>
                </div>
              )}
              {report.manifest.url && (
                <div className="border-b border-slate-800/70 pb-2">
                  <span className="text-slate-400 block mb-0.5">Manifest URL</span>
                  <span className="font-mono text-[11px] text-cyan-300 break-all">
                    {report.manifest.url}
                  </span>
                </div>
              )}
              <p className="text-slate-400 pt-1 leading-relaxed">
                {report.manifest.notes}
              </p>
            </div>
          </section>

          {/* Static Script Indicators */}
          <section className="glass-card rounded-3xl p-6">
            <div className="flex items-center gap-2.5 mb-3">
              <Code2 className="h-5 w-5 text-emerald-400" />
              <h3 className="text-base font-bold text-white">
                Static Script Indicators
              </h3>
            </div>
            <div className="space-y-2.5">
              {report.scriptIndicators.map((ind, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-800/75 bg-slate-900/45 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-200 break-all">
                      {ind.label}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        ind.detected
                          ? "bg-amber-500/15 text-amber-300"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {ind.detected ? "Flagged" : "Clear"}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">{ind.detail}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
