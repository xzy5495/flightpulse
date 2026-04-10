import { NextResponse } from "next/server";

/** 健康检查，便于部署探活与本地验证 API 路由 */
export function GET() {
  return NextResponse.json({
    ok: true,
    service: "flightpulse",
    ts: new Date().toISOString(),
  });
}
