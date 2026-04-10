"use client";

import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/api/client";
import type { FlightDeal } from "@/types";

interface DealsResponse {
  ok: boolean;
  deals: FlightDeal[];
  count: number;
}

export function useDeals() {
  return useQuery({
    queryKey: ["deals"],
    queryFn: () => apiJson<DealsResponse>("/api/deals"),
  });
}