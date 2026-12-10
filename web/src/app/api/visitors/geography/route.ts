export const dynamic = "force-dynamic";
import { geographicOverview, hasMetricsService, metricsResponse } from "@/lib/metricsService";

export async function GET() {
  if (!hasMetricsService()) return metricsResponse(null, 503);
  try { return metricsResponse(await geographicOverview("visitors")); }
  catch { return metricsResponse(null, 503); }
}
