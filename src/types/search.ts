/** 首页搜索栏与特价筛选 */
export type CabinClass =
  | "economy"
  | "premium_economy"
  | "business"
  | "first";

export type QuickFilterId = "weekend" | "next_month_lowest" | "visa_free";

export interface FlightSearchCriteria {
  origin: string;
  destination: string;
  dateFrom?: Date;
  dateTo?: Date;
  passengers: number;
  cabin: CabinClass;
  quickFilters: QuickFilterId[];
}
