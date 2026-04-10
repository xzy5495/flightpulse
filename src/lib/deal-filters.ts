import {
  addMonths,
  endOfDay,
  getDay,
  isSameMonth,
  isWithinInterval,
  parseISO,
  startOfDay,
  startOfMonth,
} from "date-fns";
import type { FlightDeal } from "@/types";
import type { FlightSearchCriteria, QuickFilterId } from "@/types/search";

/** 演示用：常见对中国护照较便利的短途目的地（IATA） */
export const VISA_FRIENDLY_DESTINATIONS = new Set([
  "SIN",
  "BKK",
  "KUL",
  "DPS",
  "MLE",
  "HKT",
]);

function applyQuickFilter(
  deals: FlightDeal[],
  id: QuickFilterId,
  referenceDate: Date,
): FlightDeal[] {
  switch (id) {
    case "visa_free":
      return deals.filter((d) => VISA_FRIENDLY_DESTINATIONS.has(d.destination));
    case "weekend":
      return deals.filter((d) => {
        const day = getDay(parseISO(d.departDate));
        return day === 0 || day === 6;
      });
    case "next_month_lowest": {
      const targetMonth = addMonths(startOfMonth(referenceDate), 1);
      const inMonth = deals.filter((d) =>
        isSameMonth(parseISO(d.departDate), targetMonth),
      );
      if (inMonth.length === 0) return [];
      const min = Math.min(...inMonth.map((d) => d.currentPrice));
      return inMonth.filter((d) => d.currentPrice === min);
    }
    default:
      return deals;
  }
}

export function filterDeals(
  deals: FlightDeal[],
  criteria: FlightSearchCriteria,
  referenceDate: Date = new Date(),
): FlightDeal[] {
  let result = [...deals];

  const origin = criteria.origin.trim().toUpperCase();
  if (origin) {
    result = result.filter(
      (d) => d.origin.includes(origin) || origin.includes(d.origin),
    );
  }

  const destination = criteria.destination.trim().toUpperCase();
  if (destination) {
    result = result.filter(
      (d) =>
        d.destination.includes(destination) ||
        destination.includes(d.destination),
    );
  }

  if (criteria.dateFrom || criteria.dateTo) {
    const start = criteria.dateFrom
      ? startOfDay(criteria.dateFrom)
      : new Date(0);
    const end = criteria.dateTo ? endOfDay(criteria.dateTo) : new Date(8_640_000_000_000_000);
    result = result.filter((d) =>
      isWithinInterval(parseISO(d.departDate), { start, end }),
    );
  }

  const order: QuickFilterId[] = [
    "visa_free",
    "weekend",
    "next_month_lowest",
  ];
  for (const id of order) {
    if (criteria.quickFilters.includes(id)) {
      result = applyQuickFilter(result, id, referenceDate);
    }
  }

  return result;
}

export function defaultSearchCriteria(): FlightSearchCriteria {
  return {
    origin: "",
    destination: "",
    dateFrom: undefined,
    dateTo: undefined,
    passengers: 1,
    cabin: "economy",
    quickFilters: [],
  };
}
