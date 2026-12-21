/**
 * Shared TypeScript types for WebGuard — AI-Powered Website Permission
 * and Privacy Awareness System.
 */

export type RiskLevel = "Low" | "Medium" | "High";

export type PermissionKey = "location" | "camera" | "microphone" | "notifications";

export interface PermissionFinding {
  key: PermissionKey;
  label: string;
  requested: boolean;
  riskWeight: number;
  explanation: string;
  triggerSource: string; // e.g., "Static script hint (demo)", "Manifest capability (demo)"
}

export type HeaderKey =
  | "https"
  | "hsts"
  | "csp"
  | "xFrameOptions"
  | "xContentTypeOptions"
  | "referrerPolicy";

export interface SecurityHeaderFinding {
  key: HeaderKey;
  name: string;
  headerName: string;
  present: boolean;
  value: string | null;
  riskWeight: number;
  explanation: string;
}

export interface ManifestSummary {
  detected: boolean;
  url: string | null;
  name: string | null;
  displayMode: string | null;
  hasPermissionsField: boolean;
  notes: string;
}

export interface ScriptIndicator {
  label: string;
  category: "Media API" | "Geolocation" | "Push / Notification" | "Tracking" | "Storage" | "Security";
  detected: boolean;
  detail: string;
}

export interface ScoreBreakdown {
  permissionsPoints: number;
  headersPoints: number;
  rawTotal: number;
  cappedTotal: number;
  httpsPenaltyApplied: boolean;
}

export type DataSourceMode = "live-headers-demo-permissions" | "fallback-mock";

export interface ScanReport {
  id: string;
  url: string;
  hostname: string;
  finalUrl: string;
  httpStatus: number | null;
  scannedAt: string;
  durationMs: number;
  dataSource: DataSourceMode;
  fetchNote: string;
  riskScore: number; // 0-100
  riskLevel: RiskLevel;
  scoreBreakdown: ScoreBreakdown;
  permissions: PermissionFinding[];
  securityHeaders: SecurityHeaderFinding[];
  manifest: ManifestSummary;
  scriptIndicators: ScriptIndicator[];
  externalScriptCount: number;
  aiInsight: string;
  recommendations: string[];
  /** Indicates permissions and static scripts are deterministically simulated */
  isDemoAnalysis: boolean;
}

export interface DashboardStats {
  totalScans: number;
  averageRiskScore: number;
  highRiskSites: number;
  mostRequestedPermission: {
    key: PermissionKey | null;
    label: string;
    count: number;
    percentage: number;
  };
  permissionFrequency: Array<{
    permission: string;
    key: PermissionKey;
    count: number;
    percentage: number;
  }>;
  riskDistribution: Array<{
    name: RiskLevel;
    value: number;
    color: string;
  }>;
}

export interface ScansApiResponse {
  scans: ScanReport[];
  stats: DashboardStats;
}
