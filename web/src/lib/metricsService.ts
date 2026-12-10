import { countryName, geolocateIp } from "./geolocation";
import { logger } from "./logger";
import type { GeographicBreakdown, VisitorMetrics, DownloadMetrics } from "./metricsContract";

export function hasMetricsService() {
  return Boolean(process.env.VISITOR_API_URL && (process.env.VISITOR_ID_HASH_SECRET || process.env.VISITOR_IP_HASH_SECRET));
}

export function metricsResponse(value: unknown, status = 200, setCookie: string | null = null) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (setCookie) headers.set("Set-Cookie", setCookie);
  return Response.json(value, { status, headers });
}

export async function metricsRpc<T>(name: string, parameters: Record<string, unknown> = {}): Promise<T> {
  const api = process.env.VISITOR_API_URL;
  if (!api) throw new Error("metrics service not configured");
  const result = await fetch(new URL(`/rpc/${name}`, api), {
    method: "POST", cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parameters), signal: AbortSignal.timeout(8000),
  });
  if (!result.ok) throw new Error(`metrics service unavailable (${result.status})`);
  return await result.json() as T;
}

export const visitorOverview = () => metricsRpc<VisitorMetrics>("visitor_overview_v2");
export const downloadOverview = () => metricsRpc<DownloadMetrics>("download_overview_v2");
export async function geographicOverview(metric: "visitors" | "downloads") {
  const data = await metricsRpc<GeographicBreakdown>("metrics_geography", { p_metric: metric });
  return {
    ...data,
    topCities: data.topCities.map((item) => ({ ...item, context: countryName(item.context) })),
    topRegions: data.topRegions.map((item) => ({ ...item, context: countryName(item.context) })),
    topCountries: data.topCountries.map((item) => ({ ...item, name: countryName(item.name) })),
  };
}

export async function recordMetric(metric: "visitors" | "downloads", hash: string, ip: string | null) {
  const location = ip ? await geolocateIp(ip) : null;
  if (ip && !location) logger.warn("visitor.geolocation.failed", { reason: "location_unavailable" });
  const result = await metricsRpc<VisitorMetrics | DownloadMetrics>(
    metric === "visitors" ? "register_website_visit" : "register_profile_download_v2",
    {
      p_visitor_hash: hash,
      p_city: location?.city ?? null,
      p_region: location?.region ?? null,
      p_country_code: location?.countryCode ?? null,
    },
  );
  logger.info(metric === "visitors" ? "visitor.database.write" : "download.database.write", { status: "recorded" });
  return result;
}
