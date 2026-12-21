import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative z-10 mt-20 border-t border-cyan-500/15 bg-[#040812]/90 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          {/* Brand */}
          <div className="max-w-lg">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-400/30">
                <ShieldCheck className="h-5 w-5 text-cyan-300" />
              </div>
              <div>
                <p className="font-bold text-white">
                  Web<span className="text-cyan-400">Guard</span>
                </p>
                <p className="text-xs text-slate-400">
                  AI-Powered Website Permission &amp; Privacy Awareness System
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Know what a website asks before you allow it. Built to raise user
              awareness around browser permissions, HTTP security headers, and
              privacy best practices.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <Link href="/" className="text-slate-300 hover:text-cyan-300 transition-colors">
              Home
            </Link>
            <Link href="/analyze" className="text-cyan-400 hover:text-cyan-300 transition-colors">
              Analyze
            </Link>
            <Link href="/dashboard" className="text-slate-300 hover:text-cyan-300 transition-colors">
              Dashboard
            </Link>
            <Link href="/about" className="text-slate-300 hover:text-cyan-300 transition-colors">
              About &amp; Survey
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} WebGuard. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/20 bg-cyan-500/5 px-3 py-1 text-cyan-300/90">
            Privacy Awareness Demo
          </p>
        </div>
      </div>
    </footer>
  );
}
