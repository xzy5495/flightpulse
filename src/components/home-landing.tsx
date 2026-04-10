"use client";

import { useMemo, useState } from "react";
import type { FlightDeal } from "@/types";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Loader2, Plane } from "lucide-react";
import { useDeals } from "@/hooks/use-deals";
import {
  defaultSearchCriteria,
  filterDeals,
} from "@/lib/deal-filters";
import { useVisaPreferences } from "@/contexts/visa-preferences-context";
import { filterDealsByVisaEligibility } from "@/lib/visa-rules";
import { AnimatedDealGrid } from "@/components/animated-deal-grid";
import { DealDetailDialog } from "@/components/deal-detail-dialog";
import { SearchForm } from "@/components/search-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { FlightSearchCriteria } from "@/types/search";

/** 项目内静态资源：`public/hero-flight-aerial.jpg` */
const HERO_IMAGE = "/hero-flight-aerial.jpg";

export function HomeLanding() {
  const { data, isPending, isError } = useDeals();
  const [criteria, setCriteria] = useState<FlightSearchCriteria>(() =>
    defaultSearchCriteria(),
  );
  const [detailDeal, setDetailDeal] = useState<FlightDeal | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const { eligibleOnly, credentials } = useVisaPreferences();

  const filtered = useMemo(() => {
    let list = filterDeals(data?.deals ?? [], criteria);
    if (eligibleOnly && credentials.size > 0) {
      list = filterDealsByVisaEligibility(list, credentials);
    }
    return list;
  }, [data?.deals, criteria, eligibleOnly, credentials]);

  return (
    <div className="flex flex-col">
      <DealDetailDialog
        deal={detailDeal}
        open={detailOpen}
        onOpenChange={(o) => {
          setDetailOpen(o);
          if (!o) setDetailDeal(null);
        }}
      />
      <section className="relative isolate min-h-[min(100svh,920px)] w-full overflow-hidden">
        <Image
          src={HERO_IMAGE}
          alt="高空俯瞰云层与机翼的航拍画面"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/55 to-slate-950/90"
          aria-hidden
        />
        <div className="relative mx-auto flex min-h-[min(100svh,920px)] max-w-6xl flex-col justify-end px-4 pb-12 pt-24 sm:px-6 sm:pb-16 sm:pt-28 lg:justify-center lg:pb-20 lg:pt-16">
          <div className="max-w-2xl lg:max-w-3xl">
            <Badge
              variant="secondary"
              className="mb-4 border-white/20 bg-white/10 text-white backdrop-blur-sm"
            >
              <Plane className="mr-1 h-3 w-3" />
              专注特价逻辑
            </Badge>
            <h1 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
              下一站，
              <span className="text-sky-300">用更聪明的方式起飞</span>
            </h1>
            <p className="mt-4 max-w-xl text-pretty text-sm leading-relaxed text-slate-200 sm:text-base">
              简洁搜索、清晰比价。输入航线与日期，一键结合「周末」「下月低价」「免签」等快捷条件，筛选下方实时特价列表。
            </p>
          </div>

          <div className="mt-8 w-full lg:mt-10">
            <SearchForm onApply={setCriteria} />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              特价雷达
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              共 {filtered.length} 条结果
              {isPending && "（加载中…）"}
            </p>
          </div>
          <Button variant="outline" size="sm" asChild className="shrink-0">
            <Link href="/deals" className="gap-1">
              全部特价
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {isError && (
          <p className="mt-6 text-sm text-destructive">
            暂时无法加载特价数据，请稍后重试。
          </p>
        )}

        {isPending && !isError && (
          <div className="mt-10 flex justify-center text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin" aria-label="加载中" />
          </div>
        )}

        {!isPending && !isError && filtered.length === 0 && (
          <Card className="mt-8 border-dashed">
            <CardHeader>
              <CardTitle className="text-lg">没有匹配的特价</CardTitle>
              <CardDescription>
                试试放宽日期或机场代码，或关闭部分快速筛选后再搜索。
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        <AnimatedDealGrid
          deals={filtered}
          onOpenDetail={(d) => {
            setDetailDeal(d);
            setDetailOpen(true);
          }}
        />

        <div className="mt-16 grid gap-6 sm:grid-cols-3">
          {[
            {
              title: "航线雷达",
              desc: "按预算与日期筛选全球航线，发现隐藏低价。",
            },
            {
              title: "特价速递",
              desc: "航司促销与限时闪购集中展示，一目了然。",
            },
            {
              title: "订阅提醒",
              desc: "关注航线与价格阈值，降价第一时间通知。",
            },
          ].map((item) => (
            <Card key={item.title} className="border-border/80">
              <CardHeader>
                <CardTitle className="text-lg">{item.title}</CardTitle>
                <CardDescription>{item.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
