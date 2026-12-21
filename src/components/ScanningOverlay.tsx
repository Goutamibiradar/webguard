"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Shield, FileJson, Code2, Sparkles } from "lucide-react";

const SCAN_STEPS = [
  {
    id: 0,
    title: "Fetching HTTP headers",
    subtitle: "Inspecting HTTPS/TLS, HSTS, CSP, X-Frame-Options, and security policies",
    icon: Shield,
  },
  {
    id: 1,
    title: "Checking manifest",
    subtitle: "Parsing web app manifest links, display mode, and declared capabilities",
    icon: FileJson,
  },
  {
    id: 2,
    title: "Analyzing scripts",
    subtitle: "Scanning static script indicators for media, location, and push APIs",
    icon: Code2,
  },
  {
    id: 3,
    title: "Generating AI report",
    subtitle: "Computing risk score, plain-language insights, and safety guidance",
    icon: Sparkles,
  },
];

interface ScanningOverlayProps {
  url: string;
  currentStep: number; // 0 to 4 (4 = done)
}

export function ScanningOverlay({ url, currentStep }: ScanningOverlayProps) {
  const progress = Math.min(100, Math.round((currentStep / SCAN_STEPS.length) * 100));

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-6 sm:p-8"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-400">
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
            Live Security Scan In Progress
          </div>
          <p className="mt-1.5 truncate text-base font-medium text-white font-mono">
            {url}
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-sm font-bold text-cyan-300 tabular-nums">
          {progress}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mb-7 h-2 w-full overflow-hidden rounded-full bg-slate-800/80">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400"
          initial={{ width: "0%" }}
          animate={{ width: `${Math.max(8, progress)}%` }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        />
      </div>

      {/* Pipeline Steps */}
      <div className="space-y-3">
        {SCAN_STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isCompleted = currentStep > idx;
          const isActive = currentStep === idx;

          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.08 }}
              className={`flex items-start gap-3.5 rounded-xl border p-4 transition-all ${
                isCompleted
                  ? "border-emerald-500/30 bg-emerald-500/8"
                  : isActive
                    ? "border-cyan-400/45 bg-cyan-500/10 shadow-[0_0_24px_rgba(34,211,238,0.12)]"
                    : "border-slate-800/70 bg-slate-900/35 opacity-60"
              }`}
            >
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                  isCompleted
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                    : isActive
                      ? "border-cyan-400/40 bg-cyan-500/15 text-cyan-300"
                      : "border-slate-700 bg-slate-800/60 text-slate-400"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : isActive ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={`text-sm font-semibold ${
                      isCompleted
                        ? "text-emerald-200"
                        : isActive
                          ? "text-cyan-200"
                          : "text-slate-300"
                    }`}
                  >
                    {step.title}
                  </p>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    {isCompleted ? "Done" : isActive ? "Running" : "Pending"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-400">{step.subtitle}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
