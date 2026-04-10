"use client";

import { format, startOfToday } from "date-fns";
import { zhCN } from "date-fns/locale/zh-CN";
import {
  CalendarDays,
  ChevronRight,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { defaultSearchCriteria } from "@/lib/deal-filters";
import { Switch } from "@/components/ui/switch";
import { useVisaPreferences } from "@/contexts/visa-preferences-context";
import { cn } from "@/lib/utils";
import type {
  CabinClass,
  FlightSearchCriteria,
  QuickFilterId,
} from "@/types/search";

const QUICK_FILTERS: { id: QuickFilterId; label: string }[] = [
  { id: "weekend", label: "周末出游" },
  { id: "next_month_lowest", label: "下月最低价" },
  { id: "visa_free", label: "免签目的地" },
];

const CABIN_OPTIONS: { value: CabinClass; label: string }[] = [
  { value: "economy", label: "经济舱" },
  { value: "premium_economy", label: "超级经济舱" },
  { value: "business", label: "商务舱" },
  { value: "first", label: "头等舱" },
];

export interface SearchFormProps {
  onApply: (criteria: FlightSearchCriteria) => void;
  className?: string;
}

type SearchBase = Omit<FlightSearchCriteria, "quickFilters">;

const emptyBase = (): SearchBase => {
  const d = defaultSearchCriteria();
  const { quickFilters: _q, ...rest } = d;
  return rest;
};

export function SearchForm({ onApply, className }: SearchFormProps) {
  const { eligibleOnly, setEligibleOnly } = useVisaPreferences();
  const appliedBaseRef = useRef<SearchBase>(emptyBase());

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [range, setRange] = useState<DateRange | undefined>();
  const [passengers, setPassengers] = useState("1");
  const [cabin, setCabin] = useState<CabinClass>("economy");
  const [quickFilters, setQuickFilters] = useState<QuickFilterId[]>([]);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonths, setCalendarMonths] = useState(1);
  /** 小于 sm 断点时默认收起为一条搜索条 */
  const [mobileExpanded, setMobileExpanded] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const update = () => setCalendarMonths(mq.matches ? 2 : 1);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const mergeApply = (base: SearchBase, nextQuick: QuickFilterId[]) => {
    onApply({ ...base, quickFilters: nextQuick });
  };

  const handleSearch = () => {
    const base: SearchBase = {
      origin: origin.trim(),
      destination: destination.trim(),
      dateFrom: range?.from,
      dateTo: range?.to ?? range?.from,
      passengers: Number.parseInt(passengers, 10) || 1,
      cabin,
    };
    appliedBaseRef.current = base;
    mergeApply(base, quickFilters);
  };

  const toggleQuick = (id: QuickFilterId) => {
    const next = quickFilters.includes(id)
      ? quickFilters.filter((x) => x !== id)
      : [...quickFilters, id];
    setQuickFilters(next);
    mergeApply(appliedBaseRef.current, next);
  };

  const rangeLabel =
    range?.from &&
    (range.to
      ? `${format(range.from, "M月d日", { locale: zhCN })} – ${format(range.to, "M月d日", { locale: zhCN })}`
      : format(range.from, "M月d日", { locale: zhCN }));

  return (
    <div className={cn("w-full max-w-4xl", className)}>
      <div
        className={cn(
          "rounded-2xl border border-white/20 bg-white/95 p-4 shadow-2xl shadow-primary/10 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/90",
          "sm:p-6",
        )}
      >
        <div className="sm:hidden">
          {!mobileExpanded ? (
            <button
              type="button"
              onClick={() => setMobileExpanded(true)}
              className="flex h-11 w-full items-center gap-3 rounded-xl border border-slate-200/90 bg-white/90 px-3 text-left shadow-sm backdrop-blur-sm transition-[transform,box-shadow] duration-200 hover:scale-[1.01] active:scale-[0.98] dark:border-slate-700 dark:bg-slate-950/80"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent">
                <Search className="h-4 w-4" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-foreground">
                  特价搜索
                </span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  航线 · 日期 · 乘客与舱位
                </span>
              </span>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-muted-foreground"
                aria-hidden
              />
            </button>
          ) : (
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium tracking-wide text-muted-foreground">
                完整搜索
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs text-muted-foreground"
                onClick={() => setMobileExpanded(false)}
              >
                收起
              </Button>
            </div>
          )}
        </div>

        <div
          className={cn(
            !mobileExpanded && "hidden sm:block",
            mobileExpanded && "block",
          )}
        >
        <div
          className={cn(
            "grid gap-3 sm:gap-4",
            "grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 lg:items-end",
          )}
        >
          <div className="space-y-2 sm:col-span-1 lg:col-span-3">
            <Label htmlFor="origin" className="text-xs text-muted-foreground">
              出发地
            </Label>
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                id="origin"
                placeholder="城市或机场代码"
                value={origin}
                onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                className={cn(
                  "h-11 border-slate-200 bg-white pl-9 dark:border-slate-700 dark:bg-slate-950/50",
                  "text-base sm:text-sm",
                )}
                autoCapitalize="characters"
                inputMode="text"
              />
            </div>
          </div>

          <div className="space-y-2 sm:col-span-1 lg:col-span-3">
            <Label
              htmlFor="destination"
              className="text-xs text-muted-foreground"
            >
              目的地
            </Label>
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-accent"
                aria-hidden
              />
              <Input
                id="destination"
                placeholder="城市或机场代码"
                value={destination}
                onChange={(e) => setDestination(e.target.value.toUpperCase())}
                className={cn(
                  "h-11 border-slate-200 bg-white pl-9 dark:border-slate-700 dark:bg-slate-950/50",
                  "text-base sm:text-sm",
                )}
                autoCapitalize="characters"
              />
            </div>
          </div>

          <div className="space-y-2 sm:col-span-2 lg:col-span-3">
            <Label className="text-xs text-muted-foreground">日期</Label>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className={cn(
                    "h-11 w-full justify-start border-slate-200 bg-white text-left font-normal dark:border-slate-700 dark:bg-slate-950/50",
                    !range?.from && "text-muted-foreground",
                  )}
                >
                  <CalendarDays className="mr-2 h-4 w-4 shrink-0 text-accent" />
                  <span className="truncate text-sm">
                    {rangeLabel ?? "选择出发与返程（或单程区间）"}
                  </span>
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-auto p-0"
                align="center"
                sideOffset={8}
              >
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={range?.from}
                  selected={range}
                  onSelect={setRange}
                  numberOfMonths={calendarMonths}
                  locale={zhCN}
                  disabled={{ before: startOfToday() }}
                />
                <div className="flex justify-end gap-2 border-t p-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setRange(undefined);
                    }}
                  >
                    清除
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setCalendarOpen(false)}
                  >
                    完成
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <div
            className={cn(
              "grid grid-cols-2 gap-2 sm:col-span-2 lg:col-span-3 lg:gap-3",
            )}
          >
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">乘客</Label>
              <Select value={passengers} onValueChange={setPassengers}>
                <SelectTrigger className="flex h-11 border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950/50">
                  <Users className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
                  <SelectValue placeholder="人数" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n} 人
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">舱位</Label>
              <Select
                value={cabin}
                onValueChange={(v) => setCabin(v as CabinClass)}
              >
                <SelectTrigger className="h-11 border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CABIN_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-12">
            <Button
              type="button"
              className="h-11 w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90 sm:w-auto sm:min-w-[8rem]"
              onClick={handleSearch}
            >
              <Search className="h-4 w-4" />
              搜索特价
            </Button>
            <p className="mt-2 text-xs text-muted-foreground lg:inline lg:ml-4 lg:mt-0">
              起降地与日期在点击搜索后生效；快捷筛选即时应用。
            </p>
          </div>
        </div>

        <div
          className={cn(
            "mt-4 flex flex-wrap gap-2 border-t border-slate-200/80 pt-4 dark:border-slate-700/80",
          )}
        >
          <span className="w-full text-xs font-medium text-muted-foreground sm:w-auto sm:py-1.5">
            快速筛选
          </span>
          {QUICK_FILTERS.map(({ id, label }) => {
            const active = quickFilters.includes(id);
            return (
              <Button
                key={id}
                type="button"
                size="sm"
                variant={active ? "default" : "secondary"}
                className={cn(
                  "rounded-full border-0",
                  active
                    ? "bg-accent text-accent-foreground hover:bg-accent/90"
                    : "bg-slate-100 text-foreground hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700",
                )}
                onClick={() => toggleQuick(id)}
              >
                {label}
              </Button>
            );
          })}
        </div>

        <div
          className={cn(
            "mt-4 flex flex-col gap-3 border-t border-slate-200/80 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700/80",
          )}
        >
          <div className="min-w-0 space-y-0.5">
            <Label
              htmlFor="visa-eligible-only"
              className="text-sm font-medium text-foreground"
            >
              仅显示我对免签 / 有证件的目的地
            </Label>
            <p className="text-xs text-muted-foreground">
              依据顶部「证件配置」；未勾选证件时开启无效。
            </p>
          </div>
          <Switch
            id="visa-eligible-only"
            checked={eligibleOnly}
            onCheckedChange={setEligibleOnly}
            className="shrink-0 data-[state=checked]:bg-[#38BDF8]"
            aria-label="仅显示证件匹配目的地"
          />
        </div>
        </div>
      </div>
    </div>
  );
}
