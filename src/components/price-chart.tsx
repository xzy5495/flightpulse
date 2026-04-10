"use client";

import { useId, useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PriceSeriesPoint } from "@/lib/price-series";

const ACCENT = "#38BDF8";

export interface PriceChartProps {
  data: PriceSeriesPoint[];
  currency: string;
  className?: string;
}

export function PriceChart({ data, currency, className }: PriceChartProps) {
  const gid = useId().replace(/:/g, "");
  const gradId = `priceFill-${gid}`;

  const domain = useMemo(() => {
    const prices = data.map((d) => d.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const pad = Math.max(80, (max - min) * 0.12);
    return [Math.floor(min - pad), Math.ceil(max + pad)] as [number, number];
  }, [data]);

  return (
    <div className={className}>
      <p className="mb-2 text-xs font-medium text-muted-foreground">
        近 30 天价格走势（示意）
      </p>
      <div className="h-[260px] w-full sm:h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 6, right: 8, left: -18, bottom: 0 }}
          >
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={ACCENT} stopOpacity={0.45} />
                <stop offset="100%" stopColor={ACCENT} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              className="stroke-border/60"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={domain}
              tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}`}
              width={48}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 8,
                border: "1px solid hsl(var(--border))",
                background: "hsl(var(--card) / 0.95)",
              }}
              formatter={(value) => [
                typeof value === "number"
                  ? `${currency} ${value.toLocaleString("zh-CN")}`
                  : "—",
                "价格",
              ]}
              labelFormatter={(label) => label}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke={ACCENT}
              strokeWidth={2}
              fill={`url(#${gradId})`}
              fillOpacity={1}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0, fill: ACCENT }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
