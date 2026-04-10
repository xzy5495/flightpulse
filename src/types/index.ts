/** 航线搜索与展示用的基础类型（可按数据源扩展） */
export type AirportCode = string;

/** 航空公司展示信息 */
export interface AirlineInfo {
  /** 航司全称 */
  name: string;
  /** Logo 图片 URL（如 Kiwi CDN 等公开资源） */
  logoUrl: string;
  /** IATA 二字码，便于与机场数据关联 */
  iataCode: string;
}

/** 单条特价航线（Mock / 真实 API 对齐此结构） */
export interface FlightDeal {
  id: string;
  airline: AirlineInfo;
  origin: AirportCode;
  destination: AirportCode;
  originCity: string;
  destinationCity: string;
  currency: string;
  /** 当前含税价 */
  currentPrice: number;
  /** 历史平均价（同舱等、近似航线统计） */
  historicalAvgPrice: number;
  /** 折扣率 0–100：(历史均价 − 当前价) / 历史均价 × 100 */
  discountRate: number;
  departDate: string;
  /** 剩余可售座位（示意） */
  seatsRemaining: number;
  /**
   * 性价比分值：与折扣率同源公式
   * Score = (历史均价 − 当前价) / 历史均价 × 100
   */
  valueScore: number;
  /** 数据来源或活动标签 */
  source?: string;
  /** 中转说明（Mock：直飞 / 中转城市与停留） */
  transitSummary: string;
  /** 建议旅行天数区间文案 */
  tripDayRangeLabel: string;
}

export interface RouteAlertSubscription {
  id: string;
  email: string;
  origin?: AirportCode;
  destination?: AirportCode;
  maxPrice?: number;
  createdAt: string;
}
