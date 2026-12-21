import crypto from "crypto";
import type {
  DataSourceMode,
  HeaderKey,
  ManifestSummary,
  PermissionFinding,
  PermissionKey,
  RiskLevel,
  ScanReport,
  ScoreBreakdown,
  ScriptIndicator,
  SecurityHeaderFinding,
} from "./types";

/**
 * Scoring weights specified for WebGuard:
 *  - Camera: +30
 *  - Microphone: +30
 *  - Location: +25
 *  - Notifications: +15
 *  - Each missing security header: +10
 *  - No HTTPS: minimum High risk (floor 65, forced High badge)
 */
export const PERMISSION_WEIGHTS: Record<PermissionKey, number> = {
  camera: 30,
  microphone: 30,
  location: 25,
  notifications: 15,
};

export const MISSING_HEADER_WEIGHT = 10;

const PERMISSION_META: Record<
  PermissionKey,
  { label: string; requestedDesc: string; notRequestedDesc: string; triggerSource: string }
> = {
  location: {
    label: "Location",
    requestedDesc:
      "Requests GPS, Wi-Fi, or IP-assisted geolocation access, which can reveal your physical neighborhood or travel patterns.",
    notRequestedDesc:
      "No geolocation permission prompt indicators were detected in static manifest or script analysis.",
    triggerSource: "Geolocation API pattern (demo)",
  },
  camera: {
    label: "Camera",
    requestedDesc:
      "Requests access to your device webcam or camera feed, which can capture video or images of you and your surroundings.",
    notRequestedDesc:
      "No active video capture or camera permission indicators were detected.",
    triggerSource: "MediaDevices video constraint (demo)",
  },
  microphone: {
    label: "Microphone",
    requestedDesc:
      "Requests access to your microphone input stream, creating potential eavesdropping risk if granted to untrusted sites.",
    notRequestedDesc:
      "No audio recording or microphone permission indicators were detected.",
    triggerSource: "MediaDevices audio constraint (demo)",
  },
  notifications: {
    label: "Notifications",
    requestedDesc:
      "Requests permission to send browser push notifications, which can be abused for spam, phishing alerts, or persistent distractions.",
    notRequestedDesc:
      "No push notification subscription indicators were detected during analysis.",
    triggerSource: "Push / Notification API hook (demo)",
  },
};

const HEADER_META: Record<
  HeaderKey,
  { name: string; headerName: string; presentDesc: string; missingDesc: string }
> = {
  https: {
    name: "HTTPS",
    headerName: "Transport Layer Security (TLS)",
    presentDesc:
      "Traffic between your browser and this site is encrypted, protecting credentials and session tokens from interception.",
    missingDesc:
      "Site is served over unencrypted HTTP. Attackers on public Wi-Fi could read or modify data in transit.",
  },
  hsts: {
    name: "HSTS",
    headerName: "Strict-Transport-Security",
    presentDesc:
      "Instructs browsers to always connect over HTTPS, reducing SSL-stripping and downgrade attacks.",
    missingDesc:
      "Missing HSTS header leaves first-time or mistyped HTTP connections vulnerable to downgrade attacks.",
  },
  csp: {
    name: "CSP",
    headerName: "Content-Security-Policy",
    presentDesc:
      "Restricts which scripts, frames, and resources the browser may load, limiting cross-site scripting (XSS) risk.",
    missingDesc:
      "Without a CSP header, injected third-party scripts have broader freedom to execute or exfiltrate data.",
  },
  xFrameOptions: {
    name: "X-Frame-Options",
    headerName: "X-Frame-Options",
    presentDesc:
      "Prevents the website from being embedded inside hidden iframes, mitigating clickjacking attacks.",
    missingDesc:
      "Missing X-Frame-Options may allow attackers to overlay deceptive UI frames to trick permission clicks.",
  },
  xContentTypeOptions: {
    name: "X-Content-Type-Options",
    headerName: "X-Content-Type-Options",
    presentDesc:
      "Stops browsers from MIME-sniffing files into executable types (nosniff), strengthening script integrity.",
    missingDesc:
      "Without 'nosniff', browsers might mistakenly execute non-script assets as JavaScript in edge cases.",
  },
  referrerPolicy: {
    name: "Referrer-Policy",
    headerName: "Referrer-Policy",
    presentDesc:
      "Controls how much URL context is leaked to external websites when users click outbound links.",
    missingDesc:
      "No explicit Referrer-Policy set; full source paths could be shared with third-party domains.",
  },
};

/**
 * Deterministic SHA-256 byte reader so identical URLs always produce identical demo results.
 */
function createSeededBytes(seedInput: string): Buffer {
  return crypto.createHash("sha256").update(`webguard-v1:${seedInput.toLowerCase()}`).digest();
}

function getDomainBucket(hostname: string): string {
  // Normalize leading www. so example.com and www.example.com yield consistent demo profiles
  return hostname.toLowerCase().replace(/^www\./, "");
}

/**
 * Computes deterministic simulated permissions seeded by the URL hash.
 * Includes sensible profile hints for well-known demo domains so college presentations
 * feel realistic while remaining 100% deterministic.
 */
function simulatePermissions(hostname: string, htmlHint: string): Record<PermissionKey, boolean> {
  const domain = getDomainBucket(hostname);

  // Curated presentation-stable profiles for common demo URLs
  const curated: Record<string, Record<PermissionKey, boolean>> = {
    "github.com": { location: false, camera: false, microphone: false, notifications: true },
    "wikipedia.org": { location: false, camera: false, microphone: false, notifications: false },
    "en.wikipedia.org": { location: false, camera: false, microphone: false, notifications: false },
    "mozilla.org": { location: false, camera: false, microphone: false, notifications: false },
    "developer.mozilla.org": { location: false, camera: false, microphone: false, notifications: false },
    "zoom.us": { location: false, camera: true, microphone: true, notifications: true },
    "meet.google.com": { location: false, camera: true, microphone: true, notifications: true },
    "teams.microsoft.com": { location: false, camera: true, microphone: true, notifications: true },
    "maps.google.com": { location: true, camera: false, microphone: false, notifications: true },
    "uber.com": { location: true, camera: false, microphone: false, notifications: true },
    "neverssl.com": { location: true, camera: false, microphone: false, notifications: true },
    "example.com": { location: false, camera: false, microphone: false, notifications: false },
  };

  if (curated[domain]) {
    return curated[domain];
  }

  const hash = createSeededBytes(domain);
  const lowerHtml = htmlHint.toLowerCase();

  // Base probabilities from hash bytes (kept balanced for realistic Low/Medium/High variety)
  const result: Record<PermissionKey, boolean> = {
    location: hash[0] % 100 < 38 || lowerHtml.includes("geolocation"),
    camera: hash[1] % 100 < 24 || lowerHtml.includes("getusermedia"),
    microphone: hash[2] % 100 < 26 || lowerHtml.includes("audiocontext"),
    notifications: hash[3] % 100 < 52 || lowerHtml.includes("notification.requestpermission"),
  };

  return result;
}

/**
 * Generates deterministic mock HTTP headers when live fetching is unavailable or disabled.
 */
function buildFallbackHeaders(
  urlObj: URL,
  hostname: string
): { headers: Record<HeaderKey, { present: boolean; value: string | null }>; note: string } {
  const domain = getDomainBucket(hostname);
  const isHttps = urlObj.protocol === "https:";
  const hash = createSeededBytes(`headers:${domain}`);

  const knownStrict = ["github.com", "mozilla.org", "developer.mozilla.org", "wikipedia.org", "en.wikipedia.org"];
  const knownWeak = ["neverssl.com"];

  if (knownWeak.includes(domain) || !isHttps) {
    return {
      headers: {
        https: { present: isHttps, value: isHttps ? "TLS 1.3 (simulated)" : null },
        hsts: { present: false, value: null },
        csp: { present: false, value: null },
        xFrameOptions: { present: false, value: null },
        xContentTypeOptions: { present: hash[4] % 2 === 0, value: hash[4] % 2 === 0 ? "nosniff" : null },
        referrerPolicy: { present: false, value: null },
      },
      note: "Live fetch unavailable — using deterministic fallback header profile for offline demo.",
    };
  }

  if (knownStrict.includes(domain)) {
    return {
      headers: {
        https: { present: true, value: "TLS 1.3 (simulated)" },
        hsts: { present: true, value: "max-age=31536000; includeSubDomains; preload" },
        csp: { present: true, value: "default-src 'self'; upgrade-insecure-requests" },
        xFrameOptions: { present: true, value: "DENY" },
        xContentTypeOptions: { present: true, value: "nosniff" },
        referrerPolicy: { present: true, value: "strict-origin-when-cross-origin" },
      },
      note: "Live fetch unavailable — using deterministic fallback header profile for offline demo.",
    };
  }

  return {
    headers: {
      https: { present: isHttps, value: isHttps ? "TLS 1.3 (simulated)" : null },
      hsts: { present: hash[5] % 100 < 58, value: hash[5] % 100 < 58 ? "max-age=31536000" : null },
      csp: { present: hash[6] % 100 < 45, value: hash[6] % 100 < 45 ? "default-src 'self' https:" : null },
      xFrameOptions: {
        present: hash[7] % 100 < 62,
        value: hash[7] % 100 < 62 ? "SAMEORIGIN" : null,
      },
      xContentTypeOptions: {
        present: hash[8] % 100 < 68,
        value: hash[8] % 100 < 68 ? "nosniff" : null,
      },
      referrerPolicy: {
        present: hash[9] % 100 < 52,
        value: hash[9] % 100 < 52 ? "strict-origin-when-cross-origin" : null,
      },
    },
    note: "Live fetch unavailable — using deterministic fallback header profile for offline demo.",
  };
}

function buildManifestAndScripts(
  hostname: string,
  permissions: Record<PermissionKey, boolean>,
  rawHtml: string,
  finalUrl: string
): { manifest: ManifestSummary; scriptIndicators: ScriptIndicator[]; externalScriptCount: number } {
  const domain = getDomainBucket(hostname);
  const hash = createSeededBytes(`scripts:${domain}`);

  // Parse real HTML signals if available
  const manifestMatch = rawHtml.match(/<link[^>]*rel=["']?manifest["']?[^>]*href=["']([^"']+)["']/i);
  const scriptTagMatches = rawHtml.match(/<script\b[^>]*src=["']([^"']+)["']/gi) ?? [];

  let manifestUrl: string | null = null;
  if (manifestMatch?.[1]) {
    try {
      manifestUrl = new URL(manifestMatch[1], finalUrl).toString();
    } catch {
      manifestUrl = manifestMatch[1];
    }
  }

  const detectedManifest = Boolean(manifestUrl) || hash[10] % 100 < 55;
  const manifest: ManifestSummary = {
    detected: detectedManifest,
    url: manifestUrl ?? (detectedManifest ? `https://${domain}/manifest.json` : null),
    name: detectedManifest ? domain.split(".")[0].toUpperCase() + " Web App" : null,
    displayMode: detectedManifest ? (hash[11] % 2 === 0 ? "standalone" : "browser") : null,
    hasPermissionsField: detectedManifest && (permissions.notifications || permissions.location),
    notes: manifestUrl
      ? "Linked web app manifest discovered in page HTML."
      : detectedManifest
        ? "Simulated manifest profile generated from domain hash (demo indicator)."
        : "No web app manifest detected.",
  };

  const externalScriptCount =
    scriptTagMatches.length > 0 ? scriptTagMatches.length : 3 + (hash[12] % 14);

  const scriptIndicators: ScriptIndicator[] = [
    {
      label: "navigator.mediaDevices.getUserMedia",
      category: "Media API",
      detected: permissions.camera || permissions.microphone,
      detail:
        permissions.camera || permissions.microphone
          ? "Video/audio capture API signature flagged in static analysis (demo)."
          : "No camera or microphone capture hooks flagged.",
    },
    {
      label: "navigator.geolocation.getCurrentPosition",
      category: "Geolocation",
      detected: permissions.location,
      detail: permissions.location
        ? "Location lookup call pattern identified in client script bundle (demo)."
        : "No active geolocation query signatures detected.",
    },
    {
      label: "Notification.requestPermission / PushManager",
      category: "Push / Notification",
      detected: permissions.notifications,
      detail: permissions.notifications
        ? "Web Push or browser notification prompt trigger detected (demo)."
        : "No browser notification prompt triggers found.",
    },
    {
      label: "Third-Party Analytics & Telemetry Scripts",
      category: "Tracking",
      detected: externalScriptCount >= 6 || hash[13] % 100 < 60,
      detail:
        externalScriptCount >= 6
          ? `Detected ${externalScriptCount} external script reference(s) that may perform analytics or telemetry.`
          : "Limited external script footprint observed.",
    },
    {
      label: "Persistent Browser Storage (localStorage / IndexedDB)",
      category: "Storage",
      detected: hash[14] % 100 < 72,
      detail:
        hash[14] % 100 < 72
          ? "Client-side persistence APIs commonly used for session preferences or identifiers."
          : "Minimal persistent client storage indicators.",
    },
  ];

  return { manifest, scriptIndicators, externalScriptCount };
}

/**
 * Generates the exact risk score, breakdown, and Low/Medium/High level.
 */
function calculateRiskScore(
  permissions: PermissionFinding[],
  headers: SecurityHeaderFinding[]
): { riskScore: number; riskLevel: RiskLevel; breakdown: ScoreBreakdown } {
  const permissionsPoints = permissions
    .filter((p) => p.requested)
    .reduce((sum, p) => sum + p.riskWeight, 0);

  const headersPoints = headers
    .filter((h) => !h.present)
    .reduce((sum, h) => sum + h.riskWeight, 0);

  const rawTotal = permissionsPoints + headersPoints;
  const httpsFinding = headers.find((h) => h.key === "https");
  const isHttpsMissing = httpsFinding ? !httpsFinding.present : false;

  let cappedTotal = Math.min(100, rawTotal);
  let httpsPenaltyApplied = false;

  // Enforce: no HTTPS = minimum High risk (65+ and High level)
  if (isHttpsMissing && cappedTotal < 65) {
    cappedTotal = 65;
    httpsPenaltyApplied = true;
  }

  let riskLevel: RiskLevel = "Low";
  if (isHttpsMissing || cappedTotal >= 61) {
    riskLevel = "High";
  } else if (cappedTotal >= 31) {
    riskLevel = "Medium";
  }

  return {
    riskScore: cappedTotal,
    riskLevel,
    breakdown: {
      permissionsPoints,
      headersPoints,
      rawTotal,
      cappedTotal,
      httpsPenaltyApplied,
    },
  };
}

/**
 * Generates a natural 3–5 sentence AI-style risk explanation tailored to the scan.
 */
function generateAiInsight(
  hostname: string,
  riskScore: number,
  riskLevel: RiskLevel,
  permissions: PermissionFinding[],
  headers: SecurityHeaderFinding[],
  dataSource: DataSourceMode
): string {
  const requested = permissions.filter((p) => p.requested).map((p) => p.label);
  const missingHeaders = headers.filter((h) => !h.present).map((h) => h.name);
  const hasHttps = headers.find((h) => h.key === "https")?.present ?? false;

  const s1 =
    riskLevel === "High"
      ? `WebGuard classifies ${hostname} as a High Risk website with a privacy score of ${riskScore}/100.`
      : riskLevel === "Medium"
        ? `WebGuard rates ${hostname} as a Medium Risk website with a privacy score of ${riskScore}/100.`
        : `WebGuard assesses ${hostname} as a Low Risk website with a strong privacy score of ${riskScore}/100.`;

  const s2 =
    requested.length > 0
      ? `Static demo analysis indicates potential requests for ${requested.join(", ")}, which may expose sensitive device sensors or user context if approved blindly.`
      : `Static demo analysis did not flag requests for sensitive device permissions such as camera, microphone, location, or push notifications.`;

  const s3 = !hasHttps
    ? `Critically, the site does not appear to enforce HTTPS encryption, which automatically elevates its profile to High Risk because data and permission prompts can be intercepted or tampered with on unsecured networks.`
    : missingHeaders.length > 0
      ? `Although HTTPS is enabled, ${missingHeaders.length} recommended HTTP security header${missingHeaders.length > 1 ? "s" : ""} (${missingHeaders.slice(0, 3).join(", ")}${missingHeaders.length > 3 ? ", and more" : ""}) ${missingHeaders.length > 1 ? "are" : "is"} missing, leaving room for stronger browser hardening.`
      : `All six evaluated HTTP security headers are present, providing strong defense-in-depth against clickjacking, downgrade attacks, and unauthorized script execution.`;

  const s4 =
    riskLevel === "High"
      ? `You should avoid granting camera, microphone, or location access here unless you explicitly trust the service and have verified its authenticity.`
      : riskLevel === "Medium"
        ? `Grant permissions selectively using your browser's "Allow while visiting" option and review site settings periodically.`
        : `Even on low-risk sites, keep browser permission prompts restricted to features you actively use.`;

  const s5 =
    dataSource === "fallback-mock"
      ? `Note that live HTTP headers could not be reached for this scan, so a deterministic fallback header profile was combined with the demo permission model.`
      : `Live HTTP headers were inspected server-side while permission and script findings use deterministic demo seeding for repeatable analysis.`;

  return `${s1} ${s2} ${s3} ${s4} ${s5}`;
}

/**
 * Produces practical, actionable safety recommendations based on detected issues.
 */
function generateRecommendations(
  permissions: PermissionFinding[],
  headers: SecurityHeaderFinding[]
): string[] {
  const tips: string[] = [];
  const has = (k: PermissionKey) => permissions.some((p) => p.key === k && p.requested);
  const missing = (k: HeaderKey) => headers.some((h) => h.key === k && !h.present);

  if (missing("https")) {
    tips.push("Check if the site uses HTTPS before entering any personal data or credentials.");
  }
  if (has("camera")) {
    tips.push("Don't allow camera access on untrusted sites; use a temporary 'Allow this time' choice when needed.");
  }
  if (has("microphone")) {
    tips.push("Restrict microphone access to active video or voice calls, and revoke it right after your session.");
  }
  if (has("location")) {
    tips.push("Only share location data when a feature clearly needs it, or enter your city manually instead.");
  }
  if (has("notifications")) {
    tips.push("Block unexpected push notification prompts to prevent spam, fake virus alerts, and phishing links.");
  }
  if (missing("csp")) {
    tips.push("Keep your browser updated and consider a privacy/script-blocking extension on sites lacking CSP.");
  }
  if (missing("xFrameOptions")) {
    tips.push("Double-check the address bar before clicking permission dialogs to avoid clickjacking overlays.");
  }
  if (missing("hsts")) {
    tips.push("Always type https:// explicitly or enable 'Always use secure connections' in your browser settings.");
  }

  // Always provide a baseline of practical privacy advice
  tips.push("Audit saved site permissions monthly in Browser Settings → Privacy and Security → Site Settings.");
  tips.push("Close inactive browser tabs that hold elevated device permissions.");

  return tips;
}

/**
 * Executes a full server-side WebGuard scan for a validated URL.
 */
export async function analyzeWebsite(normalizedUrl: string, hostname: string): Promise<ScanReport> {
  const startTime = Date.now();
  const urlObj = new URL(normalizedUrl);
  const offlineDemoMode = process.env.WEBGUARD_OFFLINE_DEMO_MODE === "true";
  const timeoutMs = Number(process.env.WEBGUARD_FETCH_TIMEOUT_MS) || 6000;

  let finalUrl = normalizedUrl;
  let httpStatus: number | null = null;
  let rawHtml = "";
  let dataSource: DataSourceMode = "live-headers-demo-permissions";
  let fetchNote = "Live HTTP headers fetched server-side; permissions & scripts use deterministic demo analysis.";

  let headerStates: Record<HeaderKey, { present: boolean; value: string | null }>;

  if (offlineDemoMode) {
    dataSource = "fallback-mock";
    const fallback = buildFallbackHeaders(urlObj, hostname);
    headerStates = fallback.headers;
    fetchNote = "Offline demo mode enabled — using deterministic mock header and permission profiles.";
  } else {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(normalizedUrl, {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "User-Agent": "WebGuard-Privacy-Analyzer/1.0 (+Educational Project)",
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5",
        },
        cache: "no-store",
      });

      finalUrl = response.url || normalizedUrl;
      httpStatus = response.status;

      // Read a bounded slice of HTML for manifest/script hints
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("text/html") || contentType.includes("xhtml")) {
        const text = await response.text();
        rawHtml = text.slice(0, 65000);
      }

      const finalIsHttps = finalUrl.toLowerCase().startsWith("https://");
      const getH = (name: string) => {
        const val = response.headers.get(name);
        return val && val.trim().length > 0 ? val.trim() : null;
      };

      const hstsVal = getH("strict-transport-security");
      const cspVal = getH("content-security-policy");
      const xfoVal = getH("x-frame-options");
      const xctoVal = getH("x-content-type-options");
      const rpVal = getH("referrer-policy");

      headerStates = {
        https: { present: finalIsHttps, value: finalIsHttps ? "HTTPS enabled" : null },
        hsts: { present: Boolean(hstsVal), value: hstsVal },
        csp: { present: Boolean(cspVal), value: cspVal ? cspVal.slice(0, 120) : null },
        xFrameOptions: { present: Boolean(xfoVal), value: xfoVal },
        xContentTypeOptions: { present: Boolean(xctoVal), value: xctoVal },
        referrerPolicy: { present: Boolean(rpVal), value: rpVal },
      };
    } catch {
      dataSource = "fallback-mock";
      const fallback = buildFallbackHeaders(urlObj, hostname);
      headerStates = fallback.headers;
      fetchNote = fallback.note;
    } finally {
      clearTimeout(timer);
    }
  }

  const permMap = simulatePermissions(hostname, rawHtml);
  const permissions: PermissionFinding[] = (
    ["location", "camera", "microphone", "notifications"] as PermissionKey[]
  ).map((key) => {
    const requested = permMap[key];
    return {
      key,
      label: PERMISSION_META[key].label,
      requested,
      riskWeight: PERMISSION_WEIGHTS[key],
      explanation: requested ? PERMISSION_META[key].requestedDesc : PERMISSION_META[key].notRequestedDesc,
      triggerSource: requested ? PERMISSION_META[key].triggerSource : "None detected",
    };
  });

  const securityHeaders: SecurityHeaderFinding[] = (
    ["https", "hsts", "csp", "xFrameOptions", "xContentTypeOptions", "referrerPolicy"] as HeaderKey[]
  ).map((key) => {
    const state = headerStates[key];
    return {
      key,
      name: HEADER_META[key].name,
      headerName: HEADER_META[key].headerName,
      present: state.present,
      value: state.value,
      riskWeight: MISSING_HEADER_WEIGHT,
      explanation: state.present ? HEADER_META[key].presentDesc : HEADER_META[key].missingDesc,
    };
  });

  const { manifest, scriptIndicators, externalScriptCount } = buildManifestAndScripts(
    hostname,
    permMap,
    rawHtml,
    finalUrl
  );

  const { riskScore, riskLevel, breakdown } = calculateRiskScore(permissions, securityHeaders);
  const aiInsight = generateAiInsight(
    hostname,
    riskScore,
    riskLevel,
    permissions,
    securityHeaders,
    dataSource
  );
  const recommendations = generateRecommendations(permissions, securityHeaders);

  const idSeed = crypto
    .createHash("sha256")
    .update(`${hostname}:${Date.now()}:${Math.random()}`)
    .digest("hex")
    .slice(0, 10);

  return {
    id: `wg-${idSeed}`,
    url: normalizedUrl,
    hostname,
    finalUrl,
    httpStatus,
    scannedAt: new Date().toISOString(),
    durationMs: Math.max(120, Date.now() - startTime),
    dataSource,
    fetchNote,
    riskScore,
    riskLevel,
    scoreBreakdown: breakdown,
    permissions,
    securityHeaders,
    manifest,
    scriptIndicators,
    externalScriptCount,
    aiInsight,
    recommendations,
    isDemoAnalysis: true,
  };
}
