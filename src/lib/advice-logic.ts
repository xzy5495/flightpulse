import type { FlightDeal } from "@/types";

/** 购买建议档位 */
export type AdviceTone = "buy_now" | "wait" | "fair_value" | "expensive";

export interface PurchaseAdvice {
  tone: AdviceTone;
  /** 中文 + 英文标签（展示用） */
  label: string;
  /** Tailwind 语义色：success / warning / secondary / destructive */
  variant: "success" | "warning" | "secondary" | "destructive";
}

/**
 * 规则（相对历史均价）：
 * - 现价 < 均价的 85% → 立即购买
 * - 现价在均价的 90%–110% 之间 → 持续观望
 * - 85%–90% → 价格向好，可择机
 * - >110% → 偏高，暂缓
 */
export function getPurchaseAdvice(
  currentPrice: number,
  historicalAvgPrice: number,
): PurchaseAdvice {
  if (historicalAvgPrice <= 0) {
    return {
      tone: "wait",
      label: "持续观望 (Wait and See)",
      variant: "warning",
    };
  }

  const ratio = currentPrice / historicalAvgPrice;

  if (ratio < 0.85) {
    return {
      tone: "buy_now",
      label: "立即购买 (Great Deal)",
      variant: "success",
    };
  }

  if (ratio >= 0.9 && ratio <= 1.1) {
    return {
      tone: "wait",
      label: "持续观望 (Wait and See)",
      variant: "warning",
    };
  }

  if (ratio >= 0.85 && ratio < 0.9) {
    return {
      tone: "fair_value",
      label: "择机入手 (Fair)",
      variant: "secondary",
    };
  }

  return {
    tone: "expensive",
    label: "暂缓下单 (Above Average)",
    variant: "destructive",
  };
}

/**
 * 模拟「AI 解读」文案：结合建议档位、性价比分与行程天数区间。
 */
export function buildAdviceNarrative(
  deal: FlightDeal,
  advice: PurchaseAdvice,
): string {
  const route = `${deal.originCity}—${deal.destinationCity}`;
  const windowLabel = deal.tripDayRangeLabel;
  const score = deal.valueScore.toFixed(1);

  switch (advice.tone) {
    case "buy_now":
      return `该航线近 30 天价格走势回落明显，当前票面约低于历史均价的显著区间，性价比分值 ${score}。结合您计划的 ${windowLabel} 出行窗口，整体处于历史相对低位，建议锁定该价格以避免后续反弹。`;
    case "wait":
      return `价格正围绕历史均价窄幅波动，尚未出现极端偏离；适合继续观察余票与临近出发周的放位情况。若您的行程落在 ${windowLabel}，可设置降价提醒，避免在震荡区间追高。`;
    case "fair_value":
      return `现价略低于均价但仍未进入「抄底」区间，趋势上偏向温和友好。若 ${route} 在 ${windowLabel} 内弹性较大，可对比前后三天票价后再下单。`;
    case "expensive":
    default:
      return `当前报价高于历史常态区间，近 30 天曲线亦未显示持续下行。若非刚性日期，建议延后数日或放宽 ${windowLabel} 组合，等待下一轮促销窗口。`;
  }
}
