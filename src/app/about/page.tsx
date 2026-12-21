"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Target,
  AlertCircle,
  BookOpen,
  Workflow,
  CheckCircle2,
  FileText,
  ScanSearch,
  GraduationCap,
} from "lucide-react";
import { MethodologyDiagram } from "@/components/MethodologyDiagram";

const OBJECTIVES = [
  "Analyze publicly accessible HTTP security headers (HTTPS, HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy) on any target website using server-side fetching.",
  "Detect and present key browser permission indicators—Location, Camera, Microphone, and Notifications—along with web manifest and static script cues.",
  "Compute a transparent, rule-based privacy risk score (0–100) and classify websites into Low, Medium, or High risk tiers.",
  "Generate simple, AI-style natural-language explanations and actionable safety recommendations accessible to non-technical users.",
  "Provide an interactive analytics dashboard to track historical scans, permission frequencies, and risk-level distributions.",
];

const LITERATURE = [
  {
    author: "Harbach (2024)",
    focus: "User Privacy Awareness & Permission Decisions",
    summary:
      "Examines how end-users interpret security and privacy permission dialogs in everyday computing contexts, highlighting that technical jargon often leads to habitual or uninformed approvals.",
  },
  {
    author: "Nomoto (2023)",
    focus: "Web Security Headers & Client-Side Exposure",
    summary:
      "Studies adoption patterns of HTTP defense headers (such as CSP, HSTS, and X-Frame-Options) across public websites and demonstrates their role in hardening browser-side trust boundaries.",
  },
  {
    author: "Kim & Lee (2023)",
    focus: "Browser Permission Abuse & Risk Indicators",
    summary:
      "Analyzes how web applications request sensitive capabilities—particularly notifications, geolocation, and media devices—and motivates lightweight risk scoring to flag excessive exposure.",
  },
  {
    author: "Nguyen & Stock (2025)",
    focus: "Automated Web Manifest & Script Privacy Analysis",
    summary:
      "Investigates static web artifacts, manifest metadata, and script-level indicators to surface privacy risks early without requiring invasive runtime instrumentation or browser exploits.",
  },
];

const REFERENCES = [
  "[1] Harbach, M. (2024). Research on user comprehension, decision-making, and risk perception in device and browser permission prompts.",
  "[2] Nomoto, K. (2023). Empirical study of HTTP security response header deployment and browser-side privacy protection mechanisms.",
  "[3] Kim, S., & Lee, J. (2023). Analysis of web permission requests, notification abuse patterns, and risk assessment methodologies.",
  "[4] Nguyen, T., & Stock, B. (2025). Static analysis of web manifests, client-side scripts, and automated web privacy awareness frameworks.",
  "[5] MDN Web Docs — HTTP Security Headers, Permissions API, and Web App Manifest Specifications (Mozilla Foundation).",
  "[6] OWASP Foundation — Secure Headers Project and Web Application Security Best Practices.",
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-3xl mx-auto"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
          <GraduationCap className="h-3.5 w-3.5" />
          Academic Project Overview
        </div>
        <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
          About Web<span className="text-cyan-400">Guard</span>
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-400 leading-relaxed">
          AI-Powered Website Permission and Privacy Awareness System — developed at
          Bapuji Institute of Engineering and Technology, Department of Computer
          Science and Engineering.
        </p>
      </motion.div>

      {/* Problem Statement & Objectives */}
      <div className="grid gap-6 lg:grid-cols-2">
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-2xl p-6 sm:p-8"
        >
          <div className="flex items-center gap-2.5 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-400/30 bg-red-500/12 text-red-300">
              <AlertCircle className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-white">Problem Statement</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-300">
            Modern websites frequently request sensitive device permissions—including
            geolocation, camera, microphone, and browser push notifications—while
            operating behind varying levels of transport and HTTP header security.
            Most everyday users encounter abrupt browser prompts without knowing whether
            a site enforces encryption, omits critical protective headers, or carries
            elevated privacy risk.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            As a result, users often click &ldquo;Allow&rdquo; out of habit or
            confusion, unintentionally exposing personal context, audio/video hardware,
            or notification channels to spam and phishing. There is a clear need for an
            accessible, pre-emptive tool that explains website privacy posture in plain
            language.
          </p>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.08 }}
          className="glass-card rounded-2xl p-6 sm:p-8"
        >
          <div className="flex items-center gap-2.5 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/12 text-emerald-300">
              <Target className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-white">Objectives</h2>
          </div>
          <ul className="space-y-3">
            {OBJECTIVES.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                <span className="leading-relaxed">{obj}</span>
              </li>
            ))}
          </ul>
        </motion.section>
      </div>

      {/* Literature Survey */}
      <section>
        <div className="flex items-center gap-2.5 mb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/12 text-cyan-300">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Literature Survey</h2>
            <p className="text-xs text-slate-400">
              Key research themes motivating WebGuard&rsquo;s privacy awareness approach
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {LITERATURE.map((item, idx) => (
            <motion.div
              key={item.author}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.06 }}
              className="glass-card glass-card-hover rounded-2xl p-5"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="rounded-lg border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1 text-xs font-bold text-cyan-300">
                  {item.author}
                </span>
                <span className="text-[11px] font-medium text-emerald-400/90 text-right">
                  {item.focus}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {item.summary}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Methodology Diagram */}
      <section>
        <div className="flex items-center gap-2.5 mb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/12 text-emerald-300">
            <Workflow className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">System Methodology</h2>
            <p className="text-xs text-slate-400">
              Input URL → Header &amp; Manifest Analysis → Permission Detection → AI Risk
              Engine → Report Dashboard
            </p>
          </div>
        </div>

        <MethodologyDiagram />
      </section>

      {/* Conclusion & References */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="glass-card rounded-2xl p-6 sm:p-8 lg:col-span-5">
          <h2 className="text-xl font-bold text-white mb-3">Conclusion</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            WebGuard bridges the gap between technical web security indicators and
            everyday user understanding. By combining real server-side HTTP security
            header inspection with repeatable, deterministic permission risk modeling and
            clear AI-style summaries, the platform empowers users to make informed privacy
            decisions before granting access to sensitive device resources.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Future extensions can integrate live headless-browser runtime auditing,
            browser extension alerts, and continuous threat-intelligence feeds to provide
            real-time protection directly inside the address bar.
          </p>
          <Link
            href="/analyze"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 transition-all"
          >
            <ScanSearch className="h-4 w-4" />
            Try a Live Scan
          </Link>
        </section>

        <section className="glass-card rounded-2xl p-6 sm:p-8 lg:col-span-7">
          <div className="flex items-center gap-2.5 mb-4">
            <FileText className="h-5 w-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">References</h2>
          </div>
          <ul className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-slate-300">
            {REFERENCES.map((ref, idx) => (
              <li
                key={idx}
                className="rounded-lg border border-slate-800/75 bg-slate-900/40 px-3.5 py-2.5"
              >
                {ref}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-slate-500">
            Note: Literature entries summarize the core research themes associated with
            the cited authors for academic project presentation.
          </p>
        </section>
      </div>
    </div>
  );
}
