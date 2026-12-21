"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import type { DashboardStats } from "@/lib/types";

interface DashboardChartsProps {
  stats: DashboardStats;
}

export function DashboardCharts({ stats }: DashboardChartsProps) {
  const hasPieData = stats.riskDistribution.some((d) => d.value > 0);
  const barColors = ["#22d3ee", "#10b981", "#38bdf8", "#34d399"];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Bar Chart: Permission Frequency */}
      <div className="glass-card rounded-2xl p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-white">
            Permission Request Frequency
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            How often each sensitive permission appeared across {stats.totalScans} scan
            {stats.totalScans === 1 ? "" : "s"}
          </p>
        </div>

        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={stats.permissionFrequency}
              margin={{ top: 10, right: 16, left: -12, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(148, 163, 184, 0.12)"
                vertical={false}
              />
              <XAxis
                dataKey="permission"
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                axisLine={{ stroke: "rgba(148,163,184,0.2)" }}
              />
              <YAxis
                allowDecimals={false}
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(34, 211, 238, 0.08)" }}
                contentStyle={{
                  backgroundColor: "#0a1326",
                  borderColor: "rgba(34, 211, 238, 0.3)",
                  borderRadius: "12px",
                  color: "#f1f5f9",
                  fontSize: "12px",
                }}
                formatter={(value: number, _name, item) => [
                  `${value} site${value === 1 ? "" : "s"} (${item?.payload?.percentage ?? 0}%)`,
                  "Requested",
                ]}
              />
              <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={56}>
                {stats.permissionFrequency.map((entry, idx) => (
                  <Cell key={entry.key} fill={barColors[idx % barColors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie Chart: Risk-Level Distribution */}
      <div className="glass-card rounded-2xl p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-white">
            Risk-Level Distribution
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Breakdown of scanned websites across Low, Medium, and High risk tiers
          </p>
        </div>

        <div className="h-[290px] w-full flex flex-col sm:flex-row items-center justify-center gap-6">
          {hasPieData ? (
            <>
              <div className="h-[240px] w-full sm:w-3/5">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.riskDistribution.filter((d) => d.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={92}
                      paddingAngle={4}
                      stroke="rgba(5, 10, 20, 0.9)"
                      strokeWidth={2}
                    >
                      {stats.riskDistribution
                        .filter((d) => d.value > 0)
                        .map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0a1326",
                        borderColor: "rgba(34, 211, 238, 0.3)",
                        borderRadius: "12px",
                        color: "#f1f5f9",
                        fontSize: "12px",
                      }}
                      formatter={(value: number, name: string) => {
                        const pct =
                          stats.totalScans > 0
                            ? Math.round((value / stats.totalScans) * 100)
                            : 0;
                        return [`${value} site${value === 1 ? "" : "s"} (${pct}%)`, `${name} Risk`];
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-row sm:flex-col gap-3 sm:gap-4 w-full sm:w-2/5 justify-center">
                {stats.riskDistribution.map((item) => {
                  const pct =
                    stats.totalScans > 0
                      ? Math.round((item.value / stats.totalScans) * 100)
                      : 0;
                  return (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/45 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-3 w-3 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-sm font-medium text-slate-200">
                          {item.name}
                        </span>
                      </div>
                      <span className="text-sm font-bold text-white tabular-nums">
                        {item.value}{" "}
                        <span className="text-xs font-normal text-slate-400">
                          ({pct}%)
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-400">
              No scan data available yet. Run your first scan to populate charts.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
