"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  Gauge,
  AlertOctagon,
  ShieldAlert,
  ScanSearch,
  ExternalLink,
  Loader2,
  RefreshCw,
} from "lucide-react";
import type { ScansApiResponse } from "@/lib/types";
import { DashboardCharts } from "@/components/DashboardCharts";
import { RiskBadge } from "@/components/RiskGauge";
import { PermissionIcon } from "@/components/PermissionIcon";

export default function DashboardPage() {
  const [data, setData] = useState<ScansApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadDashboard() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/scans", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load dashboard data.");
      const json: ScansApiResponse = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-cyan-400" />
        <p className="mt-4 text-sm text-slate-400">Loading analytics dashboard...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="glass-card rounded-3xl p-8">
          <p className="text-red-300 font-semibold">{error || "No data available."}</p>
          <button
            type="button"
            onClick={loadDashboard}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-500/20 border border-cyan-400/35 px-4 py-2 text-sm text-cyan-200 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  const { stats, scans } = data;

  const statCards = [
    {
      label: "Total Scans",
      value: stats.totalScans,
      sub: "Websites analyzed",
      icon: Activity,
      accent: "text-cyan-300 border-cyan-400/30 bg-cyan-500/12",
    },
    {
      label: "Average Risk Score",
      value: `${stats.averageRiskScore}`,
      suffix: "/100",
      sub: "Across all scans",
      icon: Gauge,
      accent: "text-amber-300 border-amber-400/30 bg-amber-500/12",
    },
    {
      label: "High-Risk Sites",
      value: stats.highRiskSites,
      sub:
        stats.totalScans > 0
          ? `${Math.round((stats.highRiskSites / stats.totalScans) * 100)}% of scanned sites`
          : "0% of scanned sites",
      icon: AlertOctagon,
      accent: "text-red-300 border-red-400/30 bg-red-500/12",
    },
    {
      label: "Most Requested Permission",
      value: stats.mostRequestedPermission.label,
      sub:
        stats.mostRequestedPermission.count > 0
          ? `In ${stats.mostRequestedPermission.count} site${stats.mostRequestedPermission.count === 1 ? "" : "s"} (${stats.mostRequestedPermission.percentage}%)`
          : "No requests yet",
      icon: ShieldAlert,
      accent: "text-emerald-300 border-emerald-400/30 bg-emerald-500/12",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Analytics Overview
          </p>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Privacy Scan Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Track website risk trends, browser permission frequencies, and recent
            security header audits.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/60 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/40 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <Link
            href="/analyze"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:brightness-110 transition-all"
          >
            <ScanSearch className="h-4 w-4" />
            New Scan
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="glass-card glass-card-hover rounded-2xl p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {card.label}
                </p>
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${card.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                {card.value}
                {card.suffix && (
                  <span className="text-sm font-medium text-slate-500">
                    {card.suffix}
                  </span>
                )}
              </p>
              <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Recharts Visualizations */}
      <DashboardCharts stats={stats} />

      {/* Recent Scans Table */}
      <section className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
          <div>
            <h2 className="text-xl font-bold text-white">Recent Scans</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Click any row to open the full detailed report
            </p>
          </div>
          <span className="rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold text-cyan-300 self-start sm:self-auto">
            {scans.length} total record{scans.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-4 font-semibold">Website URL</th>
                <th className="py-3 px-4 font-semibold">Risk Score</th>
                <th className="py-3 px-4 font-semibold">Risk Level</th>
                <th className="py-3 px-4 font-semibold">Permissions</th>
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 pl-4 font-semibold text-right">Report</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {scans.map((scan) => {
                const dateStr = new Date(scan.scannedAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                });
                const activePerms = scan.permissions.filter((p) => p.requested);

                return (
                  <tr
                    key={scan.id}
                    className="group hover:bg-cyan-500/5 transition-colors"
                  >
                    <td className="py-4 pr-4">
                      <Link
                        href={`/results/${encodeURIComponent(scan.id)}`}
                        className="font-mono text-sm font-medium text-white group-hover:text-cyan-300 transition-colors"
                      >
                        {scan.hostname}
                      </Link>
                      <p className="truncate max-w-[260px] text-[11px] text-slate-500 font-mono">
                        {scan.url}
                      </p>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-bold text-sm text-white tabular-nums">
                        {scan.riskScore}
                      </span>
                      <span className="text-xs text-slate-500">/100</span>
                    </td>
                    <td className="py-4 px-4">
                      <RiskBadge level={scan.riskLevel} size="sm" />
                    </td>
                    <td className="py-4 px-4">
                      {activePerms.length > 0 ? (
                        <div className="flex items-center gap-1.5">
                          {activePerms.map((p) => (
                            <span
                              key={p.key}
                              title={p.label}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-500/10 text-amber-300"
                            >
                              <PermissionIcon permission={p.key} className="h-3.5 w-3.5" />
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-emerald-400/90">None</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-400 whitespace-nowrap">
                      {dateStr}
                    </td>
                    <td className="py-4 pl-4 text-right">
                      <Link
                        href={`/results/${encodeURIComponent(scan.id)}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 transition-colors"
                      >
                        View
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
