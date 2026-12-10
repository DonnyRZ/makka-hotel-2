import { hasMetricsService } from "@/lib/metricsService";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET() {
  return Response.json(
    {
      status: "ok",
      service: "makka-hotel-2",
      release: process.env.MECCA_RELEASE || "development",
      metricsConfigured: hasMetricsService(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
