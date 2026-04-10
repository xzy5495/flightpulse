/** 用户可勾选的旅行证件（Mock 规则用） */
export type VisaCredentialId =
  | "cn_passport"
  | "us_visa"
  | "schengen"
  | "jp_visa";

export interface VisaCredentialOption {
  id: VisaCredentialId;
  label: string;
}

export const VISA_CREDENTIAL_OPTIONS: VisaCredentialOption[] = [
  { id: "cn_passport", label: "中国护照" },
  { id: "us_visa", label: "美国有效签证 (F1/J1/B1)" },
  { id: "schengen", label: "申根签证" },
  { id: "jp_visa", label: "日本签证" },
];
