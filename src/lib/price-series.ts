import { format, subDays } from "date-fns";

export interface PriceSeriesPoint {
  /** 横轴展示用 */
  label: string;
  price: number;
}

/** 简单字符串哈希 → 0..1 */
function hash01(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return (Math.abs(h) % 10000) / 10000;
}

/**
 * 生成过去 30 天（含今天）的示意价格曲线，末点严格等于 currentPrice，
 * 整体围绕 historicalAvg 波动并收敛至现价。
 */
export function buildThirtyDayPriceSeries(
  historicalAvg: number,
  currentPrice: number,
  seedKey: string,
): PriceSeriesPoint[] {
  const rng = (i: number) => hash01(`${seedKey}-${i}`);
  const out: PriceSeriesPoint[] = [];
  const today = new Date();

  for (let i = 0; i < 30; i++) {
    const day = subDays(today, 29 - i);
    const t = i / 29;
    const wave = Math.sin(t * Math.PI * 2.2) * 0.04 + (rng(i) - 0.5) * 0.035;
    const startBias = 0.02 + rng(i + 100) * 0.06;
    const blended =
      historicalAvg * (1 + startBias * (1 - t) + wave) * (1 - t * 0.15) +
      currentPrice * t * 1.05;
    let price = Math.round(blended);
    if (i === 29) price = currentPrice;
    out.push({
      label: format(day, "M/d"),
      price,
    });
  }

  return out;
}
