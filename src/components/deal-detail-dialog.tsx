"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  buildAdviceNarrative,
  getPurchaseAdvice,
  type PurchaseAdvice,
} from "@/lib/advice-logic";
import { buildThirtyDayPriceSeries } from "@/lib/price-series";
import { PriceChart } from "@/components/price-chart";
import type { FlightDeal } from "@/types";

function adviceBadgeClass(advice: PurchaseAdvice) {
  switch (advice.variant) {
    case "success":
      return "border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300";
    case "warning":
      return "border-amber-500/40 bg-amber-500/15 text-amber-900 dark:text-amber-200";
    case "destructive":
      return "border-destructive/40 bg-destructive/10 text-destructive";
    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

export interface DealDetailDialogProps {
  deal: FlightDeal | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function DealDialogBody({ deal }: { deal: FlightDeal }) {
  const [email, setEmail] = useState("");

  useEffect(() => {
    setEmail("");
  }, [deal.id]);

  const advice = getPurchaseAdvice(deal.currentPrice, deal.historicalAvgPrice);
  const narrative = buildAdviceNarrative(deal, advice);
  const series = buildThirtyDayPriceSeries(
    deal.historicalAvgPrice,
    deal.currentPrice,
    deal.id,
  );

  const handleSubscribe = () => {
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error("请填写有效邮箱地址");
      return;
    }
    toast.success(
      `订阅成功！一旦价格跌破 ${deal.currency} ${deal.currentPrice.toLocaleString("zh-CN")}，我们会立即通知你。`,
    );
  };

  return (
    <DialogContent
        className={cn(
          "max-h-[min(92vh,880px)] w-[min(96vw,56rem)] max-w-none gap-0 overflow-y-auto p-0",
          "sm:rounded-xl",
        )}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>
            {deal.originCity} 至 {deal.destinationCity} 价格详情
          </DialogTitle>
          <DialogDescription>
            查看航司、中转、价格趋势与购买建议
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-0 lg:grid-cols-2 lg:gap-0">
          <div className="border-b border-border/60 p-6 lg:border-b-0 lg:border-r lg:p-8">
            <div className="flex items-start gap-4">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-border">
                <Image
                  src={deal.airline.logoUrl}
                  alt={`${deal.airline.name} Logo`}
                  width={56}
                  height={56}
                  className="object-contain p-1.5"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold leading-tight">
                  {deal.airline.name}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {deal.originCity}（{deal.origin}）→ {deal.destinationCity}（
                  {deal.destination}）
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  出发日期 <span className="font-medium text-foreground">{deal.departDate}</span>
                  {" · "}
                  剩{" "}
                  <span className="font-medium text-foreground">
                    {deal.seatsRemaining}
                  </span>{" "}
                  席
                </p>
              </div>
            </div>

            <dl className="mt-6 space-y-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  中转与行程
                </dt>
                <dd className="mt-1 text-foreground">{deal.transitSummary}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  旅行天数区间（建议）
                </dt>
                <dd className="mt-1 text-foreground">{deal.tripDayRangeLabel}</dd>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-border/50 pt-4">
                <div>
                  <p className="text-xs text-muted-foreground">当前价</p>
                  <p className="text-xl font-semibold tabular-nums text-primary">
                    {deal.currency}{" "}
                    {deal.currentPrice.toLocaleString("zh-CN")}
                  </p>
                </div>
                <div className="min-w-[8rem]">
                  <p className="text-xs text-muted-foreground">历史均价</p>
                  <p className="text-sm tabular-nums text-muted-foreground line-through">
                    {deal.currency}{" "}
                    {deal.historicalAvgPrice.toLocaleString("zh-CN")}
                  </p>
                </div>
                {deal.source && (
                  <Badge variant="outline" className="self-end text-[10px]">
                    {deal.source}
                  </Badge>
                )}
              </div>
            </dl>

            <div className="mt-6">
              <p className="text-xs font-medium text-muted-foreground">
                智能购买建议
              </p>
              <Badge
                className={cn(
                  "mt-2 px-3 py-1 text-xs font-medium",
                  adviceBadgeClass(advice),
                )}
              >
                {advice.label}
              </Badge>
            </div>

            <div className="mt-6 space-y-3 border-t border-border/50 pt-5">
              <div>
                <Label
                  htmlFor={`deal-alert-${deal.id}`}
                  className="text-xs font-medium text-muted-foreground"
                >
                  降价提醒
                </Label>
                <p className="mt-0.5 text-[11px] text-muted-foreground/90">
                  留下邮箱，模拟航线降价推送（演示）
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
                <Input
                  id={`deal-alert-${deal.id}`}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 sm:min-w-0 sm:flex-1"
                />
                <Button
                  type="button"
                  className="h-10 shrink-0 sm:w-auto"
                  onClick={handleSubscribe}
                >
                  订阅
                </Button>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 bg-muted/30 p-6 lg:p-8">
            <PriceChart data={series} currency={deal.currency} />
            <div className="rounded-lg border border-border/60 bg-card/80 p-4 text-sm leading-relaxed text-foreground backdrop-blur-sm">
              <p className="text-xs font-medium text-muted-foreground">
                AI 解读（规则模拟）
              </p>
              <p className="mt-2 text-pretty text-muted-foreground">
                {narrative}
              </p>
            </div>
          </div>
        </div>
    </DialogContent>
  );
}

export function DealDetailDialog({
  deal,
  open,
  onOpenChange,
}: DealDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {deal ? <DealDialogBody deal={deal} /> : null}
    </Dialog>
  );
}
