export const dynamic = "force-dynamic";
import { logger } from "@/lib/logger";
import { getClientIp, isSameOrigin, resolveVisitorIdentity } from "@/lib/visitorIdentity";
import { hasMetricsService, metricsResponse, recordMetric, visitorOverview } from "@/lib/metricsService";

export async function GET() {
  if (!hasMetricsService()) return metricsResponse(null, 503);
  try { return metricsResponse(await visitorOverview()); }
  catch { logger.error("visitor.read.failed", { reason: "database_unavailable" }); return metricsResponse(null, 503); }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return metricsResponse(null, 403);
  if (!hasMetricsService()) return metricsResponse(null, 503);
  try {
    const identity = await resolveVisitorIdentity(request);
    if (identity.isBot) return metricsResponse(await visitorOverview());
    if (!identity.visitorHash) return metricsResponse({ ...(await visitorOverview()), identityPending: true }, 200, identity.setCookie);
    const overview = await recordMetric("visitors", identity.visitorHash, getClientIp(request));
    logger.info("visitor.request.completed", { status: "recorded" });
    return metricsResponse(overview);
  } catch { logger.error("visitor.request.failed", { reason: "database_unavailable" }); return metricsResponse(null, 503); }
}
