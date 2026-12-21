"use client";

import { motion } from "framer-motion";
import { Globe, FileCode2, ShieldAlert, Cpu, LayoutDashboard, ArrowRight, ArrowDown } from "lucide-react";

const STAGES = [
  {
    step: "01",
    title: "Input URL",
    desc: "User submits a website URL or domain; validated & normalized with SSRF guards.",
    icon: Globe,
    accent: "text-cyan-300 border-cyan-400/35 bg-cyan-500/12",
  },
  {
    step: "02",
    title: "Header & Manifest Analysis",
    desc: "Server-side fetch parses real HTTP security headers, TLS state, and manifest links.",
    icon: FileCode2,
    accent: "text-sky-300 border-sky-400/35 bg-sky-500/12",
  },
  {
    step: "03",
    title: "Permission Detection",
    desc: "Inspects static script indicators for Location, Camera, Microphone & Notifications.",
    icon: ShieldAlert,
    accent: "text-teal-300 border-teal-400/35 bg-teal-500/12",
  },
  {
    step: "04",
    title: "AI Risk Engine",
    desc: "Weighted scoring model calculates 0–100 score and generates plain-language insights.",
    icon: Cpu,
    accent: "text-emerald-300 border-emerald-400/35 bg-emerald-500/12",
  },
  {
    step: "05",
    title: "Report Dashboard",
    desc: "Visualizes gauges, checklists, safety tips, and historical analytics across scans.",
    icon: LayoutDashboard,
    accent: "text-cyan-200 border-cyan-400/40 bg-cyan-500/15",
  },
];

export function MethodologyDiagram() {
  return (
    <div className="glass-card rounded-2xl p-6 sm:p-8">
      <div className="flex flex-col lg:flex-row items-stretch justify-between gap-4">
        {STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const isLast = idx === STAGES.length - 1;

          return (
            <div
              key={stage.step}
              className="flex flex-col lg:flex-row items-center gap-3 flex-1"
            >
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ delay: idx * 0.08, duration: 0.4 }}
                className="w-full h-full rounded-2xl border border-cyan-500/18 bg-slate-900/55 p-5 flex flex-col items-start hover:border-cyan-400/40 transition-colors"
              >
                <div className="flex items-center justify-between w-full mb-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border ${stage.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-500">
                    STEP {stage.step}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white">{stage.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {stage.desc}
                </p>
              </motion.div>

              {!isLast && (
                <div className="shrink-0 text-cyan-400/65">
                  <ArrowRight className="hidden lg:block h-5 w-5" />
                  <ArrowDown className="block lg:hidden h-5 w-5" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
