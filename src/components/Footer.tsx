import Link from "next/link";
import { ShieldCheck, GraduationCap, Users } from "lucide-react";

const TEAM_MEMBERS = [
  "Deeksha V M",
  "Doddabasamma",
  "Goutami P Biradar",
  "Sourab M Samalad",
];

export function Footer() {
  return (
    <footer className="relative z-10 mt-20 border-t border-cyan-500/15 bg-[#040812]/90 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand Column */}
          <div>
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
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Know what a website asks before you allow it. Built to raise user
              awareness around browser permissions, HTTP security headers, and
              privacy best practices.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs">
              <Link href="/analyze" className="text-cyan-400 hover:text-cyan-300 transition-colors">
                Analyze
              </Link>
              <span className="text-slate-600">•</span>
              <Link href="/dashboard" className="text-cyan-400 hover:text-cyan-300 transition-colors">
                Dashboard
              </Link>
              <span className="text-slate-600">•</span>
              <Link href="/about" className="text-cyan-400 hover:text-cyan-300 transition-colors">
                About &amp; Survey
              </Link>
            </div>
          </div>

          {/* Institution & Guide Column */}
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <GraduationCap className="h-4 w-4 text-emerald-400" />
              <span>Academic Institution</span>
            </div>
            <p className="mt-3 text-sm font-medium text-slate-200">
              Bapuji Institute of Engineering and Technology
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Department of Computer Science and Engineering (Dept. of CSE)
            </p>
            <div className="mt-4 inline-flex flex-col rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-2.5">
              <span className="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold">
                Project Guide
              </span>
              <span className="text-sm font-medium text-slate-100">
                Prof. Archana T Chawhan
              </span>
            </div>
          </div>

          {/* Team Members Column */}
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Users className="h-4 w-4 text-cyan-400" />
              <span>Team Members</span>
            </div>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
              {TEAM_MEMBERS.map((member) => (
                <li
                  key={member}
                  className="flex items-center gap-2 rounded-lg border border-slate-800/80 bg-slate-900/40 px-3 py-2 text-sm text-slate-300"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                  <span>{member}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} WebGuard Project • Bapuji Institute of
            Engineering and Technology, Dept. of CSE
          </p>
          <p className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/20 bg-cyan-500/5 px-3 py-1 text-cyan-300/90">
            Educational Privacy Awareness Demo
          </p>
        </div>
      </div>
    </footer>
  );
}
