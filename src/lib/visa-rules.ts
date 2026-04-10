import type { VisaCredentialId } from "@/types/visa";

/** 中国护照：演示用免签 / 落地签友好目的地（IATA） */
const CN_PASSPORT_FAVORABLE = new Set<string>([
  "BKK",
  "HKT",
  "DMK",
  "USM",
  "SIN",
  "DOH",
  "KUL",
  "LGK",
  "DPS",
  "MLE",
  "SUB",
]);

/** 持有效美签：部分国家/地区免签或过境政策（演示映射，非法律意见） */
const US_VISA_FAVORABLE = new Set<string>([
  "MNL",
  "CEB",
  "CUN",
  "MEX",
  "GDL",
  "PTY",
  "SJO",
  "BOG",
]);

/** 申根签证：申根区内主要枢纽（演示） */
const SCHENGEN_FAVORABLE = new Set<string>([
  "FRA",
  "MUC",
  "CDG",
  "ORY",
  "AMS",
  "FCO",
  "MXP",
  "MAD",
  "BCN",
  "ZRH",
  "VIE",
  "CPH",
  "ARN",
]);

/** 日本签证：入境日本 */
const JP_VISA_FAVORABLE = new Set<string>([
  "NRT",
  "HND",
  "KIX",
  "FUK",
  "CTS",
  "OKA",
]);

export type VisaEntryKind = "visa_free" | "visa_waiver" | "schengen_area";

export interface VisaCheckResult {
  /** 对当前证件组合而言是否「免签 / 持有效证可入境」等友好 */
  eligible: boolean;
  kind?: VisaEntryKind;
  /** 命中说明（可选，用于调试或 Tooltip） */
  matchedCredential?: VisaCredentialId;
}

function normalizeIata(code: string): string {
  return code.trim().toUpperCase();
}

/**
 * 根据目的地机场三字码与用户持有的证件，判断友好入境状态。
 * 未选择任何证件时视为不满足（不展示「对你免签」）。
 */
export function checkVisa(
  destinationIata: string,
  userVisas: ReadonlySet<VisaCredentialId>,
): VisaCheckResult {
  const dest = normalizeIata(destinationIata);
  if (userVisas.size === 0) {
    return { eligible: false };
  }

  if (userVisas.has("cn_passport") && CN_PASSPORT_FAVORABLE.has(dest)) {
    return {
      eligible: true,
      kind: "visa_free",
      matchedCredential: "cn_passport",
    };
  }

  if (userVisas.has("us_visa") && US_VISA_FAVORABLE.has(dest)) {
    return {
      eligible: true,
      kind: "visa_waiver",
      matchedCredential: "us_visa",
    };
  }

  if (userVisas.has("schengen") && SCHENGEN_FAVORABLE.has(dest)) {
    return {
      eligible: true,
      kind: "schengen_area",
      matchedCredential: "schengen",
    };
  }

  if (userVisas.has("jp_visa") && JP_VISA_FAVORABLE.has(dest)) {
    return {
      eligible: true,
      kind: "visa_free",
      matchedCredential: "jp_visa",
    };
  }

  return { eligible: false };
}

/** 列表过滤：仅保留对用户证件友好的目的地 */
export function filterDealsByVisaEligibility<T extends { destination: string }>(
  deals: T[],
  userVisas: ReadonlySet<VisaCredentialId>,
): T[] {
  if (userVisas.size === 0) return [];
  return deals.filter((d) => checkVisa(d.destination, userVisas).eligible);
}
