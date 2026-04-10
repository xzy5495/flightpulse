"use client";

import { IdCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useVisaPreferences } from "@/contexts/visa-preferences-context";
import { cn } from "@/lib/utils";
import { VISA_CREDENTIAL_OPTIONS } from "@/types/visa";

export function VisaCredentialsPopover() {
  const { hasCredential, toggleCredential, credentials } = useVisaPreferences();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 border-border/80 bg-background/80 px-2.5 text-xs font-medium shadow-sm backdrop-blur-sm sm:px-3"
        >
          <IdCard className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
          <span className="hidden sm:inline">证件配置</span>
          <span className="sm:hidden">证件</span>
          {credentials.size > 0 && (
            <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-accent-foreground">
              {credentials.size}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-80 p-4"
        sideOffset={8}
      >
        <div className="space-y-1 pb-3">
          <p className="text-sm font-semibold">签证雷达 · 证件</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            勾选你持有的证件，特价卡片会显示「对你免签」提示；可与搜索栏「仅显示…」联动。
          </p>
        </div>
        <ul className="space-y-2.5">
          {VISA_CREDENTIAL_OPTIONS.map((opt) => {
            const checked = hasCredential(opt.id);
            return (
              <li key={opt.id}>
                <label
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-lg border border-transparent px-2 py-2 transition-colors hover:bg-muted/60",
                    checked && "border-accent/30 bg-accent/5",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCredential(opt.id)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-input text-accent focus:ring-accent"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium leading-snug">
                      {opt.label}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 border-t border-border/60 pt-3 text-[10px] leading-relaxed text-muted-foreground">
          规则为演示映射，出行前请以使馆 / 航司 / 移民局政策为准。
        </p>
      </PopoverContent>
    </Popover>
  );
}
