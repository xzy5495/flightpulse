"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Plane, TrendingDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useVisaPreferences } from "@/contexts/visa-preferences-context";
import { checkVisa } from "@/lib/visa-rules";
import { cn } from "@/lib/utils";
import type { FlightDeal } from "@/types";

function hotDealLabel(id: string): "抄底价" | "Bug价" {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h + id.charCodeAt(i) * (i + 1)) % 2;
  return h === 0 ? "抄底价" : "Bug价";
}

export interface DealCardProps {
  deal: FlightDeal;
  className?: string;
  /** 传入后卡片可点击打开详情 */
  onOpenDetail?: (deal: FlightDeal) => void;
}

export function DealCard({ deal, className, onOpenDetail }: DealCardProps) {
  const { credentials } = useVisaPreferences();
  const visaForYou = checkVisa(deal.destination, credentials);
  const showExtreme = deal.discountRate > 40;
  const extremeLabel = hotDealLabel(deal.id);
  const saved = deal.historicalAvgPrice - deal.currentPrice;

  return (
    <motion.article
      whileHover={{ y: -5, scale: 1.015 }}
      whileTap={onOpenDetail ? { scale: 0.992 } : undefined}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className={cn(
        "h-full",
        onOpenDetail &&
          "cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className,
      )}
      role={onOpenDetail ? "button" : undefined}
      tabIndex={onOpenDetail ? 0 : undefined}
      onClick={onOpenDetail ? () => onOpenDetail(deal) : undefined}
      onKeyDown={
        onOpenDetail
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpenDetail(deal);
              }
            }
          : undefined
      }
      aria-label={onOpenDetail ? `查看 ${deal.originCity} 至 ${deal.destinationCity} 详情` : undefined}
    >
      <div
        className={cn(
          "flex h-full flex-col overflow-hidden rounded-xl border border-border/60",
          "bg-card/65 shadow-sm backdrop-blur-md",
          "dark:bg-card/50 dark:border-white/10",
        )}
      >
        <div className="flex items-start justify-between gap-3 border-b border-border/50 bg-white/30 p-4 dark:bg-white/5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-white/80 ring-1 ring-border/40 dark:bg-white/10">
              <Image
                src={deal.airline.logoUrl}
                alt={`${deal.airline.name} Logo`}
                width={44}
                height={44}
                className="object-contain p-1"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                {deal.airline.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {deal.originCity} → {deal.destinationCity}
                <span className="ml-1 font-mono text-[10px] opacity-80">
                  {deal.origin} {deal.destination}
                </span>
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            {deal.source && (
              <Badge variant="outline" className="text-[10px] font-normal">
                {deal.source}
              </Badge>
            )}
            {showExtreme && (
              <Badge className="bg-amber-500 text-amber-950 hover:bg-amber-500/90">
                {extremeLabel}
              </Badge>
            )}
          </div>
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col gap-3 p-4 max-sm:min-h-[9.5rem] max-sm:pb-20 sm:gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3 sm:items-end">
            <div className="hidden sm:block">
              <p className="text-xs text-muted-foreground">当前含税价</p>
              <p className="text-2xl font-semibold tabular-nums tracking-tight text-primary">
                {deal.currency} {deal.currentPrice.toLocaleString("zh-CN")}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground line-through decoration-muted-foreground/60">
                均价约 {deal.currency}{" "}
                {deal.historicalAvgPrice.toLocaleString("zh-CN")}
              </p>
            </div>
            <div className="max-sm:w-full sm:text-right">
              <div className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-1 text-emerald-700 dark:text-emerald-400">
                <TrendingDown className="h-3.5 w-3.5" aria-hidden />
                <span className="text-sm font-semibold tabular-nums">
                  −{deal.discountRate.toFixed(1)}%
                </span>
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground sm:text-right">
                省 {deal.currency} {Math.max(0, saved).toLocaleString("zh-CN")}
              </p>
            </div>
          </div>

          <div className="absolute bottom-3 right-4 text-right sm:hidden">
            <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              现价含税
            </p>
            <p className="text-[1.65rem] font-semibold leading-[1.15] tabular-nums tracking-tight text-primary">
              {deal.currency} {deal.currentPrice.toLocaleString("zh-CN")}
            </p>
            <p className="text-[10px] text-muted-foreground line-through opacity-80">
              均 {deal.currency}
              {deal.historicalAvgPrice.toLocaleString("zh-CN")}
            </p>
          </div>

          <div className="mt-auto flex flex-col gap-2 border-t border-border/40 pt-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>出发 {deal.departDate}</span>
            <div className="flex flex-wrap items-center gap-2">
              {visaForYou.eligible && (
                <span
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/[0.08] px-2 py-0.5 text-[10px] font-medium tracking-tight text-emerald-700 shadow-sm dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
                  title="基于你已配置的证件（演示规则）"
                >
                  <Plane className="h-2.5 w-2.5" strokeWidth={2.5} aria-hidden />
                  对你免签
                </span>
              )}
              <span className="tabular-nums">
                剩 {deal.seatsRemaining} 席 · 值{" "}
                <span className="font-medium text-accent-foreground">
                  {deal.valueScore.toFixed(1)}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
