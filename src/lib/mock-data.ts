import { addDays, format } from "date-fns";
import type { FlightDeal } from "@/types";

/** Park–Miller，保证同 seed 下数据可复现 */
function createRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)]!;
}

const ROUTES = [
  { origin: "CAN", destination: "NRT", originCity: "广州", destinationCity: "东京" },
  { origin: "PVG", destination: "SIN", originCity: "上海", destinationCity: "新加坡" },
  { origin: "SZX", destination: "BKK", originCity: "深圳", destinationCity: "曼谷" },
  { origin: "PEK", destination: "KUL", originCity: "北京", destinationCity: "吉隆坡" },
  { origin: "HGH", destination: "DPS", originCity: "杭州", destinationCity: "巴厘岛" },
  { origin: "CAN", destination: "SIN", originCity: "广州", destinationCity: "新加坡" },
  { origin: "PVG", destination: "BKK", originCity: "上海", destinationCity: "曼谷" },
  { origin: "TFU", destination: "HKT", originCity: "成都", destinationCity: "普吉" },
  { origin: "XIY", destination: "MLE", originCity: "西安", destinationCity: "马累" },
  { origin: "NKG", destination: "ICN", originCity: "南京", destinationCity: "首尔" },
  { origin: "WUH", destination: "KIX", originCity: "武汉", destinationCity: "大阪" },
  { origin: "CKG", destination: "TPE", originCity: "重庆", destinationCity: "台北" },
  { origin: "TSN", destination: "FUK", originCity: "天津", destinationCity: "福冈" },
  { origin: "DLC", destination: "CTS", originCity: "大连", destinationCity: "札幌" },
  { origin: "XMN", destination: "MNL", originCity: "厦门", destinationCity: "马尼拉" },
] as const;

const AIRLINES = [
  { iataCode: "MU", name: "中国东方航空" },
  { iataCode: "CZ", name: "中国南方航空" },
  { iataCode: "CA", name: "中国国际航空" },
  { iataCode: "ZH", name: "深圳航空" },
  { iataCode: "SQ", name: "新加坡航空" },
  { iataCode: "NH", name: "全日空" },
  { iataCode: "CX", name: "国泰航空" },
  { iataCode: "MH", name: "马来西亚航空" },
  { iataCode: "GA", name: "印尼鹰航" },
  { iataCode: "KE", name: "大韩航空" },
] as const;

const SOURCES = ["flash-sale", "daily-deal", "weekend-drop", "price-alert"] as const;

const TRANSIT_OPTIONS = [
  "直飞，无中转",
  "新加坡樟宜中转，停留约 2h20m",
  "香港中转，停留约 1h45m",
  "吉隆坡中转，停留约 3h",
  "首尔仁川中转，停留约 4h",
  "曼谷素万中转，停留约 2h",
] as const;

const TRIP_DAY_RANGES = [
  "5–7 天短途",
  "6–9 天",
  "7–12 天度假窗",
  "4–6 天周末拼假",
  "8–14 天深度游",
  "5–10 天弹性窗",
] as const;

function kiwiLogoUrl(iata: string) {
  return `https://images.kiwi.com/airlines/64x64/${iata}.png`;
}

/**
 * 根据现价与历史价计算折扣率与性价比分（数值一致，保留一位小数）
 */
export function computeDealMetrics(
  historicalAvgPrice: number,
  currentPrice: number,
): { discountRate: number; valueScore: number } {
  if (historicalAvgPrice <= 0) {
    return { discountRate: 0, valueScore: 0 };
  }
  const raw = ((historicalAvgPrice - currentPrice) / historicalAvgPrice) * 100;
  const rounded = Math.round(raw * 10) / 10;
  return { discountRate: rounded, valueScore: rounded };
}

/**
 * 生成固定 20 条模拟特价数据，并按 valueScore 降序（雷达优先展示「更值」）
 */
export function generateMockDeals(seed = 20260411): FlightDeal[] {
  const rng = createRng(seed);
  const baseDate = new Date();
  const deals: FlightDeal[] = [];

  for (let i = 0; i < 20; i++) {
    const route = pick(rng, ROUTES);
    const airline = pick(rng, AIRLINES);
    const historicalAvgPrice = Math.round(800 + rng() * 6200);
    /** 前几条略抬高降幅，保证界面常能见到「抄底价 / Bug价」样例 */
    const targetDropPct =
      i < 4 ? 41 + rng() * 14 : 8 + rng() * 47;
    let currentPrice = Math.round(historicalAvgPrice * (1 - targetDropPct / 100));
    currentPrice = Math.max(199, Math.min(currentPrice, historicalAvgPrice - 50));
    const { discountRate, valueScore } = computeDealMetrics(
      historicalAvgPrice,
      currentPrice,
    );

    const dayOffset = Math.floor(rng() * 120) + 7;
    const departDate = format(addDays(baseDate, dayOffset), "yyyy-MM-dd");

    const seatsRemaining = 2 + Math.floor(rng() * 22);

    deals.push({
      id: `deal-${seed}-${i + 1}`,
      airline: {
        name: airline.name,
        iataCode: airline.iataCode,
        logoUrl: kiwiLogoUrl(airline.iataCode),
      },
      origin: route.origin,
      destination: route.destination,
      originCity: route.originCity,
      destinationCity: route.destinationCity,
      currency: "CNY",
      currentPrice,
      historicalAvgPrice,
      discountRate,
      departDate,
      seatsRemaining,
      valueScore,
      source: pick(rng, SOURCES),
      transitSummary: pick(rng, TRANSIT_OPTIONS),
      tripDayRangeLabel: pick(rng, TRIP_DAY_RANGES),
    });
  }

  return deals.sort((a, b) => b.valueScore - a.valueScore);
}
