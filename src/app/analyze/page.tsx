"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe,
  ScanSearch,
  AlertCircle,
  Lock,
  Sparkles,
  ArrowRight,
  Info,
} from "lucide-react";
import { validateAndNormalizeUrl } from "@/lib/url-validator";
import { ScanningOverlay } from "@/components/ScanningOverlay";

const QUICK_SAMPLES = [
  { label: "github.com", url: "https://github.com", tag: "Low" },
  { label: "wikipedia.org", url: "https://wikipedia.org", tag: "Low" },
  { label: "maps.google.com", url: "https://maps.google.com", tag: "Medium" },
  { label: "zoom.us", url: "https://zoom.us", tag: "High" },
  { label: "http://neverssl.com", url: "http://neverssl.com", tag: "No HTTPS" },
];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function AnalyzePage() {
  const router = useRouter();
  const [urlInput, setUrlInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [activeTargetUrl, setActiveTargetUrl] = useState("");

  async function runScan(rawUrl: string) {
    setError(null);
    const validation = validateAndNormalizeUrl(rawUrl);

    if (!validation.valid || !validation.normalizedUrl) {
      setError(validation.error || "Please enter a valid website URL or domain.");
      return;
    }

    const normalized = validation.normalizedUrl;
    setActiveTargetUrl(normalized);
    setIsScanning(true);
    setScanStep(0);

    // Kick off real server-side scan immediately while running smooth animated step sequence
    const apiPromise = fetch("/api/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: normalized }),
    }).then(async (res) => {
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Scan failed. Please try another URL.");
      }
      return data;
    });

    try {
      // Animate through the 4 stages smoothly
      await sleep(550);
      setScanStep(1);
      await sleep(600);
      setScanStep(2);
      await sleep(600);
      setScanStep(3);

      const report = await apiPromise;
      await sleep(450);
      setScanStep(4);
      await sleep(350);

      // Navigate to the dynamic results report
      router.push(`/results/${encodeURIComponent(report.id)}`);
    } catch (err) {
      setIsScanning(false);
      setScanStep(0);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while analyzing the website."
      );
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isScanning) return;
    runScan(urlInput);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
          <Sparkles className="h-3.5 w-3.5" />
          Server-Side Privacy Scanner
        </div>
        <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
          Analyze a Website
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
          Enter any public URL or domain name to inspect HTTP security headers, web
          manifest cues, static permission indicators, and receive a safety report.
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {!isScanning ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="glass-card rounded-3xl p-6 sm:p-8"
          >
            <form onSubmit={handleSubmit} noValidate>
              <label
                htmlFor="website-url"
                className="block text-sm font-semibold text-slate-200 mb-2.5"
              >
                Target Website URL or Domain
              </label>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Globe className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-cyan-400/80" />
                  <input
                    id="website-url"
                    type="text"
                    value={urlInput}
                    onChange={(e) => {
                      setUrlInput(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="e.g., github.com or https://example.com"
                    autoComplete="url"
                    spellCheck={false}
                    className={`w-full rounded-xl border bg-slate-950/70 py-3.5 pl-12 pr-4 text-sm sm:text-base text-white placeholder-slate-500 outline-none transition-all ${
                      error
                        ? "border-red-500/60 focus:border-red-400 focus:ring-2 focus:ring-red-500/20"
                        : "border-cyan-500/25 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-6 py-3.5 text-sm sm:text-base font-bold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.28)] transition-all hover:brightness-110 active:scale-[0.98] shrink-0 cursor-pointer"
                >
                  <ScanSearch className="h-5 w-5" />
                  Scan Website
                </button>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className="mt-3 flex items-start gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-red-200"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
                  <span>{error}</span>
                </motion.div>
              )}
            </form>

            {/* Quick Sample Presets */}
            <div className="mt-7 pt-6 border-t border-slate-800/80">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Try a sample website for quick demo
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_SAMPLES.map((sample) => (
                  <button
                    key={sample.url}
                    type="button"
                    onClick={() => {
                      setUrlInput(sample.url);
                      setError(null);
                    }}
                    className="group inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/55 px-3 py-1.5 text-xs text-slate-300 transition-all hover:border-cyan-400/45 hover:bg-cyan-500/10 hover:text-white cursor-pointer"
                  >
                    <span className="font-mono">{sample.label}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        sample.tag === "Low"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : sample.tag === "Medium"
                            ? "bg-amber-500/15 text-amber-300"
                            : "bg-red-500/15 text-red-300"
                      }`}
                    >
                      {sample.tag}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Info Banner */}
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-cyan-500/20 bg-cyan-500/6 p-3.5 text-xs text-slate-300">
              <Info className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
              <p className="leading-relaxed">
                WebGuard fetches real HTTP security headers from our server route (no
                CORS issues) and falls back to deterministic mock headers if a target
                blocks automated requests. Permission and script results are seeded
                deterministically by URL hash with a visible{" "}
                <strong className="text-cyan-300">Demo Analysis</strong> badge.
              </p>
            </div>
          </motion.div>
        ) : (
          <ScanningOverlay key="scanning" url={activeTargetUrl} currentStep={scanStep} />
        )}
      </AnimatePresence>

      {/* What Happens Behind the Scenes */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: Lock,
            title: "Safe Server Fetch",
            desc: "Blocks localhost and private IPs while reading response headers with a short timeout.",
          },
          {
            icon: Sparkles,
            title: "Repeatable Scoring",
            desc: "Same URL always returns the same deterministic demo profile for reliable presentations.",
          },
          {
            icon: ArrowRight,
            title: "Instant Reports",
            desc: "Every scan saves to your Dashboard so charts and stats update automatically.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-800/80 bg-slate-900/35 p-4"
            >
              <Icon className="h-4 w-4 text-emerald-400 mb-2" />
              <p className="text-sm font-semibold text-white">{item.title}</p>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
