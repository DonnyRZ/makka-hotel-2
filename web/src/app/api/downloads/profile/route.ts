export const dynamic = "force-dynamic";
import { logger } from "@/lib/logger";
import { getClientIp, isSameOrigin, resolveVisitorIdentity } from "@/lib/visitorIdentity";
import { downloadOverview, hasMetricsService, metricsResponse, recordMetric } from "@/lib/metricsService";

export async function GET() {
  if (!hasMetricsService()) return metricsResponse(null, 503);
  try { return metricsResponse(await downloadOverview()); }
  catch { logger.error("download.read.failed", { reason: "database_unavailable" }); return metricsResponse(null, 503); }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return metricsResponse(null, 403);
  if (!hasMetricsService()) return metricsResponse(null, 503);
  try {
    const identity = await resolveVisitorIdentity(request);
    if (identity.isBot) return metricsResponse(await downloadOverview());
    if (!identity.visitorHash) return metricsResponse({ ...(await downloadOverview()), identityPending: true }, 200, identity.setCookie);
    return metricsResponse(await recordMetric("downloads", identity.visitorHash, getClientIp(request)));
  } catch { logger.error("download.request.failed", { reason: "database_unavailable" }); return metricsResponse(null, 503); }
}
