"use client";

import { motion } from "framer-motion";
import { Plane } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { VisaCredentialsPopover } from "@/components/visa-credentials-popover";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/explore", label: "探索" },
  { href: "/deals", label: "特价" },
  { href: "/subscribe", label: "订阅" },
] as const;

export function Navbar() {
  const pathname = usePathname();

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md"
    >
      <div className="mx-auto grid h-14 max-w-6xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-4 sm:gap-4 sm:px-6">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 text-foreground transition-colors hover:text-accent"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Plane className="h-5 w-5" aria-hidden />
          </span>
          <span className="truncate font-semibold tracking-tight">
            FlightPulse
            <span className="ml-1.5 text-sm font-normal text-muted-foreground">
              航脉
            </span>
          </span>
        </Link>

        <nav
          className="flex items-center justify-center gap-0.5 overflow-x-auto sm:gap-1"
          aria-label="主导航"
        >
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "shrink-0 rounded-md px-2.5 py-2 text-sm font-medium transition-colors sm:px-3",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 justify-end">
          <VisaCredentialsPopover />
        </div>
      </div>
    </motion.header>
  );
}
