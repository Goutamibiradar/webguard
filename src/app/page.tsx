"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  ScanSearch,
  Gauge,
  Sparkles,
  Lightbulb,
  ArrowRight,
  Lock,
  MapPin,
  Camera,
  Mic,
  Bell,
  CheckCircle2,
  AlertTriangle,
  LayoutDashboard,
} from "lucide-react";

const FEATURES = [
  {
    title: "Permission Detection",
    description:
      "Surfaces sensitive browser permission indicators—Location, Camera, Microphone, and Notifications—before you blindly click Allow.",
    icon: ShieldCheck,
    accent: "text-cyan-300 border-cyan-400/30 bg-cyan-500/12",
  },
  {
    title: "Risk Scoring",
    description:
      "Calculates a transparent 0–100 risk score weighted by permission sensitivity, missing HTTP security headers, and HTTPS enforcement.",
    icon: Gauge,
    accent: "text-emerald-300 border-emerald-400/30 bg-emerald-500/12",
  },
  {
    title: "AI Explanations",
    description:
      "Translates technical headers, manifest settings, and static script signals into a clear, human-readable privacy summary.",
    icon: Sparkles,
    accent: "text-sky-300 border-sky-400/30 bg-sky-500/12",
  },
  {
    title: "Safety Recommendations",
    description:
      "Provides practical, tailored tips so you know exactly which permissions to restrict, block, or verify before continuing.",
    icon: Lightbulb,
    accent: "text-teal-300 border-teal-400/30 bg-teal-500/12",
  },
];

const PREVIEW_PERMS = [
  { label: "Location", icon: MapPin, status: "Requested", active: true },
  { label: "Camera", icon: Camera, status: "Not Requested", active: false },
  { label: "Microphone", icon: Mic, status: "Not Requested", active: false },
  { label: "Notifications", icon: Bell, status: "Requested", active: true },
];

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <section className="pt-14 pb-16 sm:pt-20 sm:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              AI-Powered Website Privacy Analyzer
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
              Web<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Guard</span>
              <span className="mt-2 block text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-200">
                Website Permission &amp; Privacy Awareness System
              </span>
            </h1>

            <p className="mt-5 text-lg sm:text-xl font-medium text-cyan-200/90">
              &ldquo;Know what a website asks before you allow it&rdquo;
            </p>

            <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-400">
              Inspect any website&rsquo;s publicly available permission indicators, real
              HTTP security headers, web manifest, and static script signals in seconds.
              Receive a clear risk score, AI-style explanation, and practical safety
              guidance before sharing sensitive device access.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
              <Link
                href="/analyze"
                className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-6 py-3.5 text-sm sm:text-base font-bold text-slate-950 shadow-[0_0_32px_rgba(34,211,238,0.32)] transition-all hover:brightness-110 active:scale-[0.98]"
              >
                <ScanSearch className="h-5 w-5" />
                Analyze a Website
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-500/25 bg-slate-900/55 px-6 py-3.5 text-sm sm:text-base font-semibold text-slate-100 backdrop-blur-md transition-colors hover:border-cyan-400/50 hover:bg-slate-800/70"
              >
                <LayoutDashboard className="h-4 w-4 text-cyan-400" />
                View Dashboard
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-emerald-400" />
                Server-side header inspection (No CORS limits)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
                6 HTTP security checks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                Deterministic Demo Analysis
              </span>
            </div>
          </motion.div>

          {/* Right Column: Live Preview Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="glass-card rounded-3xl p-6 relative overflow-hidden">
              <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-cyan-500/15 blur-2xl" />

              <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="truncate font-mono text-xs text-slate-300">
                    https://maps.google.com
                  </span>
                </div>
                <span className="shrink-0 rounded-full border border-amber-400/35 bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                  Medium Risk
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400">
                    Sample Privacy Score
                  </p>
                  <p className="mt-1 text-4xl font-extrabold text-amber-300 tabular-nums">
                    50<span className="text-lg font-medium text-slate-500">/100</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    5/6 Security Headers Present
                  </p>
                </div>
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-[6px] border-amber-400/80 bg-amber-500/10 shadow-[0_0_24px_rgba(245,158,11,0.25)]">
                  <AlertTriangle className="h-8 w-8 text-amber-300" />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {PREVIEW_PERMS.map((perm) => {
                  const Icon = perm.icon;
                  return (
                    <div
                      key={perm.label}
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 ${
                        perm.active
                          ? "border-amber-400/25 bg-amber-500/8"
                          : "border-slate-800 bg-slate-900/45"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          perm.active ? "text-amber-300" : "text-slate-500"
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-200">
                          {perm.label}
                        </p>
                        <p
                          className={`text-[10px] ${
                            perm.active ? "text-amber-300" : "text-emerald-400"
                          }`}
                        >
                          {perm.status}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 rounded-xl border border-cyan-500/20 bg-cyan-500/6 p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                  <Sparkles className="h-3.5 w-3.5" /> AI Insight Preview
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  Location and Notification indicators align with mapping features.
                  Grant access only while actively navigating and add Referrer-Policy
                  for stronger privacy.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Cards Section */}
      <section className="py-12 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Core Capabilities
          </p>
          <h2 className="mt-2.5 text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Complete Privacy Visibility in One Scan
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-400">
            Designed to help students, everyday users, and privacy learners understand
            what happens behind browser permission prompts.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ delay: idx * 0.08, duration: 0.45 }}
                className="glass-card glass-card-hover rounded-2xl p-6 flex flex-col"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl border ${feat.accent}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-white">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {feat.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Quick Scoring Transparency Strip */}
      <section className="py-10">
        <div className="glass-card rounded-3xl p-6 sm:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                Transparent Risk Model
              </p>
              <h3 className="mt-2 text-2xl sm:text-3xl font-bold text-white">
                How WebGuard Scores Every Website
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                Every score is easy to verify: sensitive permissions carry higher risk
                weights, each missing HTTP security header adds +10 points, and any site
                without HTTPS is automatically elevated to High Risk.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
              {[
                { label: "Camera", pts: "+30", color: "text-red-300" },
                { label: "Microphone", pts: "+30", color: "text-red-300" },
                { label: "Location", pts: "+25", color: "text-amber-300" },
                { label: "Notifications", pts: "+15", color: "text-cyan-300" },
                { label: "Missing Header", pts: "+10", color: "text-sky-300" },
                { label: "No HTTPS", pts: "High Floor", color: "text-red-400" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-800/80 bg-slate-900/55 px-4 py-3 text-center"
                >
                  <p className={`text-base font-extrabold tabular-nums ${item.color}`}>
                    {item.pts}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="pt-8 pb-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-3xl px-6 py-12 sm:py-16 border-cyan-400/25"
        >
          <h2 className="text-2xl sm:text-4xl font-bold text-white">
            Ready to inspect a website?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-slate-400">
            Enter any domain to generate a detailed permission profile, security header
            audit, and actionable privacy recommendations.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/analyze"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-7 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_28px_rgba(34,211,238,0.28)] hover:brightness-110 transition-all"
            >
              <ScanSearch className="h-4 w-4" />
              Analyze a Website
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/55 px-6 py-3.5 text-sm font-semibold text-slate-200 hover:border-cyan-400/40 transition-colors"
            >
              Learn the Methodology
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
