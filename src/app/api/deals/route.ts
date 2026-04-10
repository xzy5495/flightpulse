import { NextResponse } from "next/server";
import { generateMockDeals } from "@/lib/mock-data";

export const dynamic = "force-dynamic";

export function GET() {
  const deals = generateMockDeals();
  return NextResponse.json({
    ok: true,
    deals,
    count: deals.length,
  });
}
