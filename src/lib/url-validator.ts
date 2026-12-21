/**
 * URL validation, normalization, and basic SSRF guard utilities.
 * Used on both the client form and the server-side scan endpoint.
 */

const HOSTNAME_REGEX =
  /^(?=.{1,253}$)(?!-)(?:[a-zA-Z0-9-]{1,63}(?<!-)\.)+[a-zA-Z]{2,63}$/;

const IPV4_REGEX = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  hostname?: string;
  error?: string;
}

/**
 * Checks whether an IPv4 string belongs to a private, loopback, or link-local range.
 */
function isPrivateIPv4(ip: string): boolean {
  const match = IPV4_REGEX.exec(ip);
  if (!match) return false;
  const octets = match.slice(1).map((n) => Number(n));
  if (octets.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;

  const [a, b] = octets;
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  return false;
}

/**
 * Normalizes and validates user-supplied URL or bare domain (e.g. "github.com").
 */
export function validateAndNormalizeUrl(rawInput: string): UrlValidationResult {
  const trimmed = (rawInput || "").trim();
  if (!trimmed) {
    return {
      valid: false,
      error: "Please enter a website URL or domain name (e.g., github.com).",
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      valid: false,
      error: "URL cannot contain spaces. Enter a valid domain like example.com.",
    };
  }

  // Reject non-http(s) schemes explicitly
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
    if (!/^https?:\/\//i.test(trimmed)) {
      return {
        valid: false,
        error: "Only HTTP and HTTPS websites are supported.",
      };
    }
  } else if (/^(javascript|data|file|ftp|mailto):/i.test(trimmed)) {
    return {
      valid: false,
      error: "Unsupported URL protocol. Please use http:// or https://.",
    };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      valid: false,
      error: "Invalid URL format. Try entering a domain such as wikipedia.org.",
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      valid: false,
      error: "Only HTTP and HTTPS URLs are allowed.",
    };
  }

  const hostname = parsed.hostname.toLowerCase();

  // Basic SSRF protection: block localhost, internal domains, IPv6 loopback, and private IPv4
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname === "::1" ||
    hostname.startsWith("[") ||
    hostname.includes(":")
  ) {
    return {
      valid: false,
      error: "Local or private network addresses cannot be scanned for security reasons.",
    };
  }

  if (IPV4_REGEX.test(hostname)) {
    if (isPrivateIPv4(hostname)) {
      return {
        valid: false,
        error: "Private or loopback IP addresses are blocked from scanning.",
      };
    }
  } else if (!HOSTNAME_REGEX.test(hostname)) {
    return {
      valid: false,
      error: "Please enter a valid domain name with a proper extension (e.g., example.com).",
    };
  }

  // Strip fragments and credentials for clean normalization
  parsed.hash = "";
  parsed.username = "";
  parsed.password = "";

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    hostname,
  };
}
