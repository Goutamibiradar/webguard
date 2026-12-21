import fs from "fs";
import path from "path";
import type { DashboardStats, PermissionKey, RiskLevel, ScanReport } from "./types";

const MAX_STORED_SCANS = 100;

function getDataFilePath(): string {
  const custom = process.env.WEBGUARD_DATA_FILE;
  if (custom) {
    return path.isAbsolute(custom) ? custom : path.join(process.cwd(), custom);
  }
  return path.join(process.cwd(), "data", "scans.json");
}

/**
 * Curated initial scan history so the Dashboard displays rich, accurate charts
 * immediately on first launch for demos and evaluations.
 */
function createSeedScans(): ScanReport[] {
  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 60 * 60 * 1000).toISOString();

  return [
    {
      id: "wg-seed-github",
      url: "https://github.com/",
      hostname: "github.com",
      finalUrl: "https://github.com/",
      httpStatus: 200,
      scannedAt: hoursAgo(2),
      durationMs: 412,
      dataSource: "fallback-mock",
      fetchNote: "Pre-seeded demo scan entry for initial dashboard presentation.",
      riskScore: 15,
      riskLevel: "Low",
      scoreBreakdown: {
        permissionsPoints: 15,
        headersPoints: 0,
        rawTotal: 15,
        cappedTotal: 15,
        httpsPenaltyApplied: false,
      },
      permissions: [
        { key: "location", label: "Location", requested: false, riskWeight: 25, explanation: "No geolocation permission prompt indicators were detected in static manifest or script analysis.", triggerSource: "None detected" },
        { key: "camera", label: "Camera", requested: false, riskWeight: 30, explanation: "No active video capture or camera permission indicators were detected.", triggerSource: "None detected" },
        { key: "microphone", label: "Microphone", requested: false, riskWeight: 30, explanation: "No audio recording or microphone permission indicators were detected.", triggerSource: "None detected" },
        { key: "notifications", label: "Notifications", requested: true, riskWeight: 15, explanation: "Requests permission to send browser push notifications, which can be abused for spam, phishing alerts, or persistent distractions.", triggerSource: "Push / Notification API hook (demo)" },
      ],
      securityHeaders: [
        { key: "https", name: "HTTPS", headerName: "Transport Layer Security (TLS)", present: true, value: "TLS 1.3", riskWeight: 10, explanation: "Traffic between your browser and this site is encrypted." },
        { key: "hsts", name: "HSTS", headerName: "Strict-Transport-Security", present: true, value: "max-age=31536000; includeSubDomains; preload", riskWeight: 10, explanation: "Instructs browsers to always connect over HTTPS." },
        { key: "csp", name: "CSP", headerName: "Content-Security-Policy", present: true, value: "default-src 'none'; base-uri 'self'", riskWeight: 10, explanation: "Restricts which scripts, frames, and resources may load." },
        { key: "xFrameOptions", name: "X-Frame-Options", headerName: "X-Frame-Options", present: true, value: "deny", riskWeight: 10, explanation: "Prevents embedding inside hidden iframes." },
        { key: "xContentTypeOptions", name: "X-Content-Type-Options", headerName: "X-Content-Type-Options", present: true, value: "nosniff", riskWeight: 10, explanation: "Stops browsers from MIME-sniffing files into executable types." },
        { key: "referrerPolicy", name: "Referrer-Policy", headerName: "Referrer-Policy", present: true, value: "origin-when-cross-origin, strict-origin-when-cross-origin", riskWeight: 10, explanation: "Controls how much URL context is leaked to external sites." },
      ],
      manifest: { detected: true, url: "https://github.com/manifest.json", name: "GitHub", displayMode: "standalone", hasPermissionsField: true, notes: "Pre-seeded manifest indicator." },
      scriptIndicators: [
        { label: "Notification.requestPermission / PushManager", category: "Push / Notification", detected: true, detail: "Web Push prompt indicator detected (demo)." },
        { label: "navigator.mediaDevices.getUserMedia", category: "Media API", detected: false, detail: "No camera or microphone capture hooks flagged." },
      ],
      externalScriptCount: 5,
      aiInsight: "WebGuard assesses github.com as a Low Risk website with a strong privacy score of 15/100. Only notification permission indicators were flagged in static demo analysis, while camera, microphone, and location remained inactive. All six evaluated HTTP security headers are present, providing strong defense-in-depth against downgrade attacks and clickjacking. Keep notification permissions limited to repositories and workflows you actively follow.",
      recommendations: [
        "Block unexpected push notification prompts to prevent distractions.",
        "Audit saved site permissions monthly in Browser Settings → Privacy and Security → Site Settings.",
      ],
      isDemoAnalysis: true,
    },
    {
      id: "wg-seed-zoom",
      url: "https://zoom.us/",
      hostname: "zoom.us",
      finalUrl: "https://zoom.us/",
      httpStatus: 200,
      scannedAt: hoursAgo(6),
      durationMs: 528,
      dataSource: "fallback-mock",
      fetchNote: "Pre-seeded demo scan entry for initial dashboard presentation.",
      riskScore: 85,
      riskLevel: "High",
      scoreBreakdown: {
        permissionsPoints: 75,
        headersPoints: 10,
        rawTotal: 85,
        cappedTotal: 85,
        httpsPenaltyApplied: false,
      },
      permissions: [
        { key: "location", label: "Location", requested: false, riskWeight: 25, explanation: "No geolocation permission prompt indicators were detected.", triggerSource: "None detected" },
        { key: "camera", label: "Camera", requested: true, riskWeight: 30, explanation: "Requests access to your device webcam or camera feed.", triggerSource: "MediaDevices video constraint (demo)" },
        { key: "microphone", label: "Microphone", requested: true, riskWeight: 30, explanation: "Requests access to your microphone input stream.", triggerSource: "MediaDevices audio constraint (demo)" },
        { key: "notifications", label: "Notifications", requested: true, riskWeight: 15, explanation: "Requests permission to send browser push notifications.", triggerSource: "Push / Notification API hook (demo)" },
      ],
      securityHeaders: [
        { key: "https", name: "HTTPS", headerName: "Transport Layer Security (TLS)", present: true, value: "TLS 1.3", riskWeight: 10, explanation: "Traffic is encrypted over HTTPS." },
        { key: "hsts", name: "HSTS", headerName: "Strict-Transport-Security", present: true, value: "max-age=31536000; includeSubDomains", riskWeight: 10, explanation: "Forces HTTPS connections." },
        { key: "csp", name: "CSP", headerName: "Content-Security-Policy", present: false, value: null, riskWeight: 10, explanation: "Missing CSP header increases script injection exposure." },
        { key: "xFrameOptions", name: "X-Frame-Options", headerName: "X-Frame-Options", present: true, value: "SAMEORIGIN", riskWeight: 10, explanation: "Mitigates clickjacking via iframe restrictions." },
        { key: "xContentTypeOptions", name: "X-Content-Type-Options", headerName: "X-Content-Type-Options", present: true, value: "nosniff", riskWeight: 10, explanation: "Disables MIME-type sniffing." },
        { key: "referrerPolicy", name: "Referrer-Policy", headerName: "Referrer-Policy", present: true, value: "strict-origin-when-cross-origin", riskWeight: 10, explanation: "Limits referrer leakage." },
      ],
      manifest: { detected: true, url: "https://zoom.us/manifest.json", name: "ZOOM Web App", displayMode: "standalone", hasPermissionsField: true, notes: "Pre-seeded manifest indicator." },
      scriptIndicators: [
        { label: "navigator.mediaDevices.getUserMedia", category: "Media API", detected: true, detail: "Video/audio capture API signature flagged (demo)." },
        { label: "Notification.requestPermission / PushManager", category: "Push / Notification", detected: true, detail: "Browser notification prompt trigger detected (demo)." },
      ],
      externalScriptCount: 11,
      aiInsight: "WebGuard classifies zoom.us as a High Risk website in terms of permission exposure with a score of 85/100. Static demo analysis reflects elevated requests for Camera, Microphone, and Notifications—expected for video conferencing, yet sensitive if granted permanently. While HTTPS and five security headers are configured, the missing CSP header adds incremental risk. Use temporary permission grants and verify meeting links before allowing media sensors.",
      recommendations: [
        "Restrict microphone and camera access to active meetings only.",
        "Confirm the official domain before joining a meeting or approving prompts.",
        "Keep browser extensions and security patches up to date.",
      ],
      isDemoAnalysis: true,
    },
    {
      id: "wg-seed-maps",
      url: "https://maps.google.com/",
      hostname: "maps.google.com",
      finalUrl: "https://maps.google.com/",
      httpStatus: 200,
      scannedAt: hoursAgo(14),
      durationMs: 390,
      dataSource: "fallback-mock",
      fetchNote: "Pre-seeded demo scan entry for initial dashboard presentation.",
      riskScore: 50,
      riskLevel: "Medium",
      scoreBreakdown: {
        permissionsPoints: 40,
        headersPoints: 10,
        rawTotal: 50,
        cappedTotal: 50,
        httpsPenaltyApplied: false,
      },
      permissions: [
        { key: "location", label: "Location", requested: true, riskWeight: 25, explanation: "Requests GPS or Wi-Fi geolocation access for navigation features.", triggerSource: "Geolocation API pattern (demo)" },
        { key: "camera", label: "Camera", requested: false, riskWeight: 30, explanation: "No active camera permission indicators detected.", triggerSource: "None detected" },
        { key: "microphone", label: "Microphone", requested: false, riskWeight: 30, explanation: "No active microphone permission indicators detected.", triggerSource: "None detected" },
        { key: "notifications", label: "Notifications", requested: true, riskWeight: 15, explanation: "Requests permission to send route or service notifications.", triggerSource: "Push / Notification API hook (demo)" },
      ],
      securityHeaders: [
        { key: "https", name: "HTTPS", headerName: "Transport Layer Security (TLS)", present: true, value: "TLS 1.3", riskWeight: 10, explanation: "Traffic is encrypted." },
        { key: "hsts", name: "HSTS", headerName: "Strict-Transport-Security", present: true, value: "max-age=31536000", riskWeight: 10, explanation: "HSTS is enabled." },
        { key: "csp", name: "CSP", headerName: "Content-Security-Policy", present: true, value: "default-src 'self' https:", riskWeight: 10, explanation: "CSP policy restricts loaded resources." },
        { key: "xFrameOptions", name: "X-Frame-Options", headerName: "X-Frame-Options", present: true, value: "SAMEORIGIN", riskWeight: 10, explanation: "Protects against external iframe framing." },
        { key: "xContentTypeOptions", name: "X-Content-Type-Options", headerName: "X-Content-Type-Options", present: true, value: "nosniff", riskWeight: 10, explanation: "MIME-type sniffing prevented." },
        { key: "referrerPolicy", name: "Referrer-Policy", headerName: "Referrer-Policy", present: false, value: null, riskWeight: 10, explanation: "No explicit Referrer-Policy set." },
      ],
      manifest: { detected: true, url: "https://maps.google.com/manifest.json", name: "Maps Web App", displayMode: "standalone", hasPermissionsField: true, notes: "Pre-seeded manifest indicator." },
      scriptIndicators: [
        { label: "navigator.geolocation.getCurrentPosition", category: "Geolocation", detected: true, detail: "Location lookup call pattern identified (demo)." },
      ],
      externalScriptCount: 8,
      aiInsight: "WebGuard rates maps.google.com as a Medium Risk website with a privacy score of 50/100. Static demo analysis detects Location and Notifications permissions, which align with mapping functionality but carry physical-location privacy implications. Five of six security headers are present, leaving only Referrer-Policy absent. Share location only while actively navigating and clear location history periodically.",
      recommendations: [
        "Only share location data when actively using directions.",
        "Use 'Allow while visiting the site' instead of permanent permission grants.",
      ],
      isDemoAnalysis: true,
    },
    {
      id: "wg-seed-wiki",
      url: "https://wikipedia.org/",
      hostname: "wikipedia.org",
      finalUrl: "https://www.wikipedia.org/",
      httpStatus: 200,
      scannedAt: hoursAgo(26),
      durationMs: 310,
      dataSource: "fallback-mock",
      fetchNote: "Pre-seeded demo scan entry for initial dashboard presentation.",
      riskScore: 0,
      riskLevel: "Low",
      scoreBreakdown: {
        permissionsPoints: 0,
        headersPoints: 0,
        rawTotal: 0,
        cappedTotal: 0,
        httpsPenaltyApplied: false,
      },
      permissions: [
        { key: "location", label: "Location", requested: false, riskWeight: 25, explanation: "No geolocation indicators detected.", triggerSource: "None detected" },
        { key: "camera", label: "Camera", requested: false, riskWeight: 30, explanation: "No camera indicators detected.", triggerSource: "None detected" },
        { key: "microphone", label: "Microphone", requested: false, riskWeight: 30, explanation: "No microphone indicators detected.", triggerSource: "None detected" },
        { key: "notifications", label: "Notifications", requested: false, riskWeight: 15, explanation: "No notification indicators detected.", triggerSource: "None detected" },
      ],
      securityHeaders: [
        { key: "https", name: "HTTPS", headerName: "Transport Layer Security (TLS)", present: true, value: "TLS 1.3", riskWeight: 10, explanation: "Encrypted connection." },
        { key: "hsts", name: "HSTS", headerName: "Strict-Transport-Security", present: true, value: "max-age=106384710; includeSubDomains; preload", riskWeight: 10, explanation: "Strong HSTS policy active." },
        { key: "csp", name: "CSP", headerName: "Content-Security-Policy", present: true, value: "default-src 'self'", riskWeight: 10, explanation: "Content Security Policy present." },
        { key: "xFrameOptions", name: "X-Frame-Options", headerName: "X-Frame-Options", present: true, value: "SAMEORIGIN", riskWeight: 10, explanation: "Clickjacking protection active." },
        { key: "xContentTypeOptions", name: "X-Content-Type-Options", headerName: "X-Content-Type-Options", present: true, value: "nosniff", riskWeight: 10, explanation: "Prevents MIME sniffing." },
        { key: "referrerPolicy", name: "Referrer-Policy", headerName: "Referrer-Policy", present: true, value: "strict-origin-when-cross-origin", riskWeight: 10, explanation: "Referrer exposure controlled." },
      ],
      manifest: { detected: false, url: null, name: null, displayMode: null, hasPermissionsField: false, notes: "No web app manifest detected." },
      scriptIndicators: [
        { label: "Third-Party Analytics & Telemetry Scripts", category: "Tracking", detected: false, detail: "Minimal external script footprint observed." },
      ],
      externalScriptCount: 2,
      aiInsight: "WebGuard assesses wikipedia.org as a Low Risk website with an exemplary privacy score of 0/100. No sensitive device permissions such as camera, microphone, location, or notifications were flagged. All six security headers are present, reflecting strong privacy engineering and HTTPS enforcement. This site serves as a strong benchmark for privacy-respecting web design.",
      recommendations: [
        "Continue verifying HTTPS lock indicators when browsing reference sites.",
        "Keep browser privacy protections enabled across all websites.",
      ],
      isDemoAnalysis: true,
    },
    {
      id: "wg-seed-neverssl",
      url: "http://neverssl.com/",
      hostname: "neverssl.com",
      finalUrl: "http://neverssl.com/",
      httpStatus: 200,
      scannedAt: hoursAgo(38),
      durationMs: 480,
      dataSource: "fallback-mock",
      fetchNote: "Pre-seeded demo scan entry for initial dashboard presentation.",
      riskScore: 90,
      riskLevel: "High",
      scoreBreakdown: {
        permissionsPoints: 40,
        headersPoints: 50,
        rawTotal: 90,
        cappedTotal: 90,
        httpsPenaltyApplied: false,
      },
      permissions: [
        { key: "location", label: "Location", requested: true, riskWeight: 25, explanation: "Demo profile flags potential location lookup risk over HTTP.", triggerSource: "Geolocation API pattern (demo)" },
        { key: "camera", label: "Camera", requested: false, riskWeight: 30, explanation: "No camera permission indicators detected.", triggerSource: "None detected" },
        { key: "microphone", label: "Microphone", requested: false, riskWeight: 30, explanation: "No microphone permission indicators detected.", triggerSource: "None detected" },
        { key: "notifications", label: "Notifications", requested: true, riskWeight: 15, explanation: "Notification prompts over insecure origins can be abused.", triggerSource: "Push / Notification API hook (demo)" },
      ],
      securityHeaders: [
        { key: "https", name: "HTTPS", headerName: "Transport Layer Security (TLS)", present: false, value: null, riskWeight: 10, explanation: "Site uses unencrypted HTTP." },
        { key: "hsts", name: "HSTS", headerName: "Strict-Transport-Security", present: false, value: null, riskWeight: 10, explanation: "Missing HSTS header." },
        { key: "csp", name: "CSP", headerName: "Content-Security-Policy", present: false, value: null, riskWeight: 10, explanation: "Missing CSP header." },
        { key: "xFrameOptions", name: "X-Frame-Options", headerName: "X-Frame-Options", present: false, value: null, riskWeight: 10, explanation: "Missing clickjacking defense." },
        { key: "xContentTypeOptions", name: "X-Content-Type-Options", headerName: "X-Content-Type-Options", present: true, value: "nosniff", riskWeight: 10, explanation: "MIME sniffing disabled." },
        { key: "referrerPolicy", name: "Referrer-Policy", headerName: "Referrer-Policy", present: false, value: null, riskWeight: 10, explanation: "No Referrer-Policy configured." },
      ],
      manifest: { detected: false, url: null, name: null, displayMode: null, hasPermissionsField: false, notes: "No web app manifest detected." },
      scriptIndicators: [
        { label: "navigator.geolocation.getCurrentPosition", category: "Geolocation", detected: true, detail: "Simulated risk indicator for unencrypted HTTP demonstration." },
      ],
      externalScriptCount: 3,
      aiInsight: "WebGuard classifies neverssl.com as a High Risk website with a score of 90/100. Because it operates over unencrypted HTTP without TLS, WebGuard automatically enforces a minimum High Risk rating—attackers on shared networks could intercept or alter page content. Five out of six recommended security headers are missing, compounding exposure to clickjacking and downgrade attacks. Never enter credentials or grant browser permissions on unencrypted HTTP websites.",
      recommendations: [
        "Check if the site uses HTTPS before entering any sensitive information.",
        "Avoid granting location, camera, microphone, or notification permissions over HTTP.",
        "Enable 'Always use secure connections' inside your browser privacy settings.",
      ],
      isDemoAnalysis: true,
    },
    {
      id: "wg-seed-uber",
      url: "https://uber.com/",
      hostname: "uber.com",
      finalUrl: "https://www.uber.com/",
      httpStatus: 200,
      scannedAt: hoursAgo(50),
      durationMs: 445,
      dataSource: "fallback-mock",
      fetchNote: "Pre-seeded demo scan entry for initial dashboard presentation.",
      riskScore: 50,
      riskLevel: "Medium",
      scoreBreakdown: {
        permissionsPoints: 40,
        headersPoints: 10,
        rawTotal: 50,
        cappedTotal: 50,
        httpsPenaltyApplied: false,
      },
      permissions: [
        { key: "location", label: "Location", requested: true, riskWeight: 25, explanation: "Requests geolocation access for pickup and ride tracking.", triggerSource: "Geolocation API pattern (demo)" },
        { key: "camera", label: "Camera", requested: false, riskWeight: 30, explanation: "No camera indicators detected.", triggerSource: "None detected" },
        { key: "microphone", label: "Microphone", requested: false, riskWeight: 30, explanation: "No microphone indicators detected.", triggerSource: "None detected" },
        { key: "notifications", label: "Notifications", requested: true, riskWeight: 15, explanation: "Requests browser notifications for ride updates.", triggerSource: "Push / Notification API hook (demo)" },
      ],
      securityHeaders: [
        { key: "https", name: "HTTPS", headerName: "Transport Layer Security (TLS)", present: true, value: "TLS 1.3", riskWeight: 10, explanation: "Encrypted connection." },
        { key: "hsts", name: "HSTS", headerName: "Strict-Transport-Security", present: true, value: "max-age=31536000", riskWeight: 10, explanation: "HSTS enabled." },
        { key: "csp", name: "CSP", headerName: "Content-Security-Policy", present: false, value: null, riskWeight: 10, explanation: "CSP header not detected." },
        { key: "xFrameOptions", name: "X-Frame-Options", headerName: "X-Frame-Options", present: true, value: "SAMEORIGIN", riskWeight: 10, explanation: "Clickjacking defense enabled." },
        { key: "xContentTypeOptions", name: "X-Content-Type-Options", headerName: "X-Content-Type-Options", present: true, value: "nosniff", riskWeight: 10, explanation: "MIME sniffing blocked." },
        { key: "referrerPolicy", name: "Referrer-Policy", headerName: "Referrer-Policy", present: true, value: "strict-origin-when-cross-origin", riskWeight: 10, explanation: "Referrer leakage limited." },
      ],
      manifest: { detected: true, url: "https://uber.com/manifest.json", name: "UBER Web App", displayMode: "standalone", hasPermissionsField: true, notes: "Pre-seeded manifest indicator." },
      scriptIndicators: [
        { label: "navigator.geolocation.getCurrentPosition", category: "Geolocation", detected: true, detail: "Location lookup indicator flagged (demo)." },
      ],
      externalScriptCount: 9,
      aiInsight: "WebGuard rates uber.com as a Medium Risk website with a score of 50/100. Location and Notifications permissions are flagged, which matches ride-hailing functionality but reveals real-time position data if left enabled. Five of six security headers are present, though adding a Content-Security-Policy would harden script security further. Only approve location temporarily during booking sessions.",
      recommendations: [
        "Only share location data when booking or tracking an active trip.",
        "Block promotional notifications if you only need email receipts.",
      ],
      isDemoAnalysis: true,
    },
    {
      id: "wg-seed-mdn",
      url: "https://developer.mozilla.org/",
      hostname: "developer.mozilla.org",
      finalUrl: "https://developer.mozilla.org/",
      httpStatus: 200,
      scannedAt: hoursAgo(72),
      durationMs: 365,
      dataSource: "fallback-mock",
      fetchNote: "Pre-seeded demo scan entry for initial dashboard presentation.",
      riskScore: 0,
      riskLevel: "Low",
      scoreBreakdown: {
        permissionsPoints: 0,
        headersPoints: 0,
        rawTotal: 0,
        cappedTotal: 0,
        httpsPenaltyApplied: false,
      },
      permissions: [
        { key: "location", label: "Location", requested: false, riskWeight: 25, explanation: "No geolocation indicators detected.", triggerSource: "None detected" },
        { key: "camera", label: "Camera", requested: false, riskWeight: 30, explanation: "No camera indicators detected.", triggerSource: "None detected" },
        { key: "microphone", label: "Microphone", requested: false, riskWeight: 30, explanation: "No microphone indicators detected.", triggerSource: "None detected" },
        { key: "notifications", label: "Notifications", requested: false, riskWeight: 15, explanation: "No notification indicators detected.", triggerSource: "None detected" },
      ],
      securityHeaders: [
        { key: "https", name: "HTTPS", headerName: "Transport Layer Security (TLS)", present: true, value: "TLS 1.3", riskWeight: 10, explanation: "Encrypted connection." },
        { key: "hsts", name: "HSTS", headerName: "Strict-Transport-Security", present: true, value: "max-age=63072000", riskWeight: 10, explanation: "Strong HSTS header." },
        { key: "csp", name: "CSP", headerName: "Content-Security-Policy", present: true, value: "default-src 'self'", riskWeight: 10, explanation: "Strict CSP configured." },
        { key: "xFrameOptions", name: "X-Frame-Options", headerName: "X-Frame-Options", present: true, value: "DENY", riskWeight: 10, explanation: "Prevents iframe embedding." },
        { key: "xContentTypeOptions", name: "X-Content-Type-Options", headerName: "X-Content-Type-Options", present: true, value: "nosniff", riskWeight: 10, explanation: "MIME sniffing blocked." },
        { key: "referrerPolicy", name: "Referrer-Policy", headerName: "Referrer-Policy", present: true, value: "strict-origin-when-cross-origin", riskWeight: 10, explanation: "Referrer Policy active." },
      ],
      manifest: { detected: true, url: "https://developer.mozilla.org/manifest.json", name: "MDN Web Docs", displayMode: "browser", hasPermissionsField: false, notes: "Pre-seeded manifest indicator." },
      scriptIndicators: [
        { label: "Persistent Browser Storage (localStorage / IndexedDB)", category: "Storage", detected: true, detail: "Used for theme and documentation preferences." },
      ],
      externalScriptCount: 3,
      aiInsight: "WebGuard assesses developer.mozilla.org as a Low Risk website with a score of 0/100. Static demo checks found no sensitive device permission prompts for camera, microphone, location, or push notifications. Every evaluated HTTP security header is properly present, minimizing browser attack surface. It is safe for regular browsing and reference use.",
      recommendations: [
        "Continue keeping browser updates enabled for ongoing web security.",
      ],
      isDemoAnalysis: true,
    },
    {
      id: "wg-seed-meet",
      url: "https://meet.google.com/",
      hostname: "meet.google.com",
      finalUrl: "https://meet.google.com/",
      httpStatus: 200,
      scannedAt: hoursAgo(96),
      durationMs: 498,
      dataSource: "fallback-mock",
      fetchNote: "Pre-seeded demo scan entry for initial dashboard presentation.",
      riskScore: 75,
      riskLevel: "High",
      scoreBreakdown: {
        permissionsPoints: 75,
        headersPoints: 0,
        rawTotal: 75,
        cappedTotal: 75,
        httpsPenaltyApplied: false,
      },
      permissions: [
        { key: "location", label: "Location", requested: false, riskWeight: 25, explanation: "No geolocation indicators detected.", triggerSource: "None detected" },
        { key: "camera", label: "Camera", requested: true, riskWeight: 30, explanation: "Requests webcam access for live video conferencing.", triggerSource: "MediaDevices video constraint (demo)" },
        { key: "microphone", label: "Microphone", requested: true, riskWeight: 30, explanation: "Requests microphone input for voice calls.", triggerSource: "MediaDevices audio constraint (demo)" },
        { key: "notifications", label: "Notifications", requested: true, riskWeight: 15, explanation: "Requests push notifications for meeting alerts.", triggerSource: "Push / Notification API hook (demo)" },
      ],
      securityHeaders: [
        { key: "https", name: "HTTPS", headerName: "Transport Layer Security (TLS)", present: true, value: "TLS 1.3", riskWeight: 10, explanation: "Encrypted connection." },
        { key: "hsts", name: "HSTS", headerName: "Strict-Transport-Security", present: true, value: "max-age=31536000; includeSubDomains", riskWeight: 10, explanation: "HSTS enabled." },
        { key: "csp", name: "CSP", headerName: "Content-Security-Policy", present: true, value: "require-trusted-types-for 'script'", riskWeight: 10, explanation: "Strong CSP with Trusted Types." },
        { key: "xFrameOptions", name: "X-Frame-Options", headerName: "X-Frame-Options", present: true, value: "DENY", riskWeight: 10, explanation: "Clickjacking blocked." },
        { key: "xContentTypeOptions", name: "X-Content-Type-Options", headerName: "X-Content-Type-Options", present: true, value: "nosniff", riskWeight: 10, explanation: "MIME sniffing blocked." },
        { key: "referrerPolicy", name: "Referrer-Policy", headerName: "Referrer-Policy", present: true, value: "origin", riskWeight: 10, explanation: "Referrer Policy active." },
      ],
      manifest: { detected: true, url: "https://meet.google.com/manifest.json", name: "Google Meet", displayMode: "standalone", hasPermissionsField: true, notes: "Pre-seeded manifest indicator." },
      scriptIndicators: [
        { label: "navigator.mediaDevices.getUserMedia", category: "Media API", detected: true, detail: "Video/audio capture API signature flagged (demo)." },
      ],
      externalScriptCount: 7,
      aiInsight: "WebGuard assigns meet.google.com a High Risk permission exposure score of 75/100 due to combined Camera, Microphone, and Notifications access requirements. Note that High Risk here reflects the sensitivity of requested hardware permissions rather than malicious intent—all six HTTP security headers are properly configured. Always verify meeting URLs and mute microphone/camera before joining sessions.",
      recommendations: [
        "Restrict camera and microphone permissions to verified meeting tabs.",
        "Use a physical webcam cover or mute toggle when not actively presenting.",
      ],
      isDemoAnalysis: true,
    },
  ];
}

// In-memory fallback cache for serverless or read-only filesystems
let memoryScans: ScanReport[] | null = null;

function readScansFromDisk(): ScanReport[] {
  const filePath = getDataFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed) && parsed.length > 0) {
        memoryScans = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall through to in-memory seed
  }

  if (memoryScans && memoryScans.length > 0) {
    return memoryScans;
  }

  const seeded = createSeedScans();
  memoryScans = seeded;
  writeScansToDisk(seeded);
  return seeded;
}

function writeScansToDisk(scans: ScanReport[]): void {
  memoryScans = scans;
  const filePath = getDataFilePath();
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(scans, null, 2), "utf-8");
  } catch {
    // Gracefully keep in-memory cache if filesystem is read-only
  }
}

export function getAllScans(): ScanReport[] {
  const scans = readScansFromDisk();
  return [...scans].sort(
    (a, b) => new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime()
  );
}

export function getScanById(id: string): ScanReport | null {
  const scans = readScansFromDisk();
  return scans.find((s) => s.id === id) ?? null;
}

export function saveScan(scan: ScanReport): ScanReport {
  const existing = readScansFromDisk();
  const updated = [scan, ...existing.filter((s) => s.id !== scan.id)].slice(0, MAX_STORED_SCANS);
  writeScansToDisk(updated);
  return scan;
}

export function deleteScanById(id: string): boolean {
  const existing = readScansFromDisk();
  const filtered = existing.filter((s) => s.id !== id);
  if (filtered.length === existing.length) return false;
  writeScansToDisk(filtered);
  return true;
}

/**
 * Computes aggregate metrics and Recharts series across all stored scans.
 */
export function computeDashboardStats(scans: ScanReport[]): DashboardStats {
  const totalScans = scans.length;
  const averageRiskScore =
    totalScans > 0
      ? Math.round(scans.reduce((acc, s) => acc + s.riskScore, 0) / totalScans)
      : 0;
  const highRiskSites = scans.filter((s) => s.riskLevel === "High").length;

  const permLabels: Record<PermissionKey, string> = {
    location: "Location",
    camera: "Camera",
    microphone: "Microphone",
    notifications: "Notifications",
  };

  const permCounts: Record<PermissionKey, number> = {
    location: 0,
    camera: 0,
    microphone: 0,
    notifications: 0,
  };

  for (const scan of scans) {
    for (const p of scan.permissions) {
      if (p.requested && p.key in permCounts) {
        permCounts[p.key] += 1;
      }
    }
  }

  const permissionFrequency = (
    ["notifications", "location", "camera", "microphone"] as PermissionKey[]
  ).map((key) => ({
    permission: permLabels[key],
    key,
    count: permCounts[key],
    percentage: totalScans > 0 ? Math.round((permCounts[key] / totalScans) * 100) : 0,
  }));

  const sortedPerms = [...permissionFrequency].sort((a, b) => b.count - a.count);
  const top = sortedPerms[0];

  const riskCounts: Record<RiskLevel, number> = { Low: 0, Medium: 0, High: 0 };
  for (const scan of scans) {
    riskCounts[scan.riskLevel] = (riskCounts[scan.riskLevel] ?? 0) + 1;
  }

  const riskDistribution: DashboardStats["riskDistribution"] = [
    { name: "Low", value: riskCounts.Low, color: "#10b981" },
    { name: "Medium", value: riskCounts.Medium, color: "#f59e0b" },
    { name: "High", value: riskCounts.High, color: "#ef4444" },
  ];

  return {
    totalScans,
    averageRiskScore,
    highRiskSites,
    mostRequestedPermission:
      top && top.count > 0
        ? {
            key: top.key,
            label: top.permission,
            count: top.count,
            percentage: top.percentage,
          }
        : {
            key: null,
            label: "None",
            count: 0,
            percentage: 0,
          },
    permissionFrequency,
    riskDistribution,
  };
}
