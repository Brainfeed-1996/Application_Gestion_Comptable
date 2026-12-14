const TRAILING_SLASH_COLLECTIONS = new Set([
  "accounts",
  "audit-logs",
  "clients",
  "health",
  "invoices",
  "journals",
  "notifications",
  "organizations",
  "payments",
  "quotes",
  "taxes",
  "transactions",
  "users",
]);

function splitUrl(url: string): { path: string; suffix: string } {
  const suffixStart = url.search(/[?#]/);
  if (suffixStart === -1) return { path: url, suffix: "" };
  return { path: url.slice(0, suffixStart), suffix: url.slice(suffixStart) };
}

export function normalizeApiUrl(url: string): string {
  if (!url) return url;
  const { path, suffix } = splitUrl(url);
  if (path.endsWith("/")) return url;
  const absolute = path.match(/^[a-z][a-z0-9+.-]*:\/\/[^/]+(\/.*)?$/i);
  const pathname = absolute ? absolute[1] ?? "" : path;
  const prefix = absolute ? path.slice(0, path.length - pathname.length) : "";
  const segments = pathname.split("/").filter(Boolean);
  const isCollection =
    (segments.length === 1 && TRAILING_SLASH_COLLECTIONS.has(segments[0])) ||
    (segments.length === 3 &&
      segments[0] === "api" &&
      segments[1] === "v1" &&
      TRAILING_SLASH_COLLECTIONS.has(segments[2]));
  if (!isCollection) return url;
  return `${prefix}${pathname}/${suffix}`;
}

export function isUsableApiId(id: string | undefined | null): id is string {
  return (
    typeof id === "string" &&
    id.trim().length > 0 &&
    id !== "undefined" &&
    id !== "null"
  );
}

export function hasInvalidIdSegment(url: string): boolean {
  const { path } = splitUrl(url);
  return path
    .split("/")
    .some((segment) => segment === "undefined" || segment === "null");
}
