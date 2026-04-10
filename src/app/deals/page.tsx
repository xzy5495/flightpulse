"use client";

import { useMemo, useState } from "react";
import { AnimatedDealGrid } from "@/components/animated-deal-grid";
import { DealDetailDialog } from "@/components/deal-detail-dialog";
import { useVisaPreferences } from "@/contexts/visa-preferences-context";
import { useDeals } from "@/hooks/use-deals";
import { filterDealsByVisaEligibility } from "@/lib/visa-rules";
import type { FlightDeal } from "@/types";

export default function DealsPage() {
  const { data, isLoading, isError } = useDeals();
  const [detailDeal, setDetailDeal] = useState<FlightDeal | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const { eligibleOnly, credentials } = useVisaPreferences();

  const visibleDeals = useMemo(() => {
    const list = data?.deals ?? [];
    if (eligibleOnly && credentials.size > 0) {
      return filterDealsByVisaEligibility(list, credentials);
    }
    return list;
  }, [data?.deals, eligibleOnly, credentials]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <DealDetailDialog
        deal={detailDeal}
        open={detailOpen}
        onOpenChange={(o) => {
          setDetailOpen(o);
          if (!o) setDetailDeal(null);
        }}
      />
      <h1 className="text-3xl font-bold tracking-tight text-primary">
        特价速递
      </h1>
      <p className="mt-2 text-muted-foreground">
        Mock 引擎按历史均价与现价自动计算折扣率与性价比分，数据每次请求由服务端生成。
      </p>

      {isLoading && (
        <p className="mt-8 text-sm text-muted-foreground">
          正在加载特价数据…
        </p>
      )}
      {isError && (
        <p className="mt-8 text-sm text-destructive">加载失败，请稍后再试。</p>
      )}

      {!isLoading && !isError && (
        <AnimatedDealGrid
          deals={visibleDeals}
          onOpenDetail={(d) => {
            setDetailDeal(d);
            setDetailOpen(true);
          }}
        />
      )}
    </div>
  );
}
