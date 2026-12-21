"use client";

export function BackgroundEffects() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle animated cyber grid */}
      <div className="absolute inset-0 cyber-grid opacity-80" />

      {/* Top radial glow */}
      <div
        className="absolute -top-48 left-1/2 -translate-x-1/2 h-[540px] w-[900px] rounded-full opacity-25 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(34,211,238,0.45) 0%, rgba(16,185,129,0.2) 45%, transparent 75%)",
        }}
      />

      {/* Right bottom emerald ambient glow */}
      <div
        className="absolute bottom-[-180px] right-[-140px] h-[480px] w-[480px] rounded-full opacity-20 blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, rgba(16,185,129,0.45) 0%, rgba(6,182,212,0.12) 55%, transparent 75%)",
        }}
      />

      {/* Left mid cyan accent glow */}
      <div
        className="absolute top-[42%] left-[-160px] h-[360px] w-[360px] rounded-full opacity-15 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(6,182,212,0.5) 0%, transparent 70%)",
        }}
      />
    </div>
  );
}
