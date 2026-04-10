"use client";

import NextTopLoader from "nextjs-toploader";
import { Toaster } from "sonner";
import { DealsFetchProgressBar } from "@/components/deals-fetch-progress-bar";

export function AppChrome() {
  return (
    <>
      <NextTopLoader
        color="#38BDF8"
        height={2}
        showSpinner={false}
        shadow="0 0 12px rgba(56,189,248,0.45)"
        zIndex={1600}
      />
      <DealsFetchProgressBar />
      <Toaster
        position="top-center"
        richColors
        closeButton
        toastOptions={{
          classNames: {
            toast:
              "rounded-xl border border-border/60 bg-card/95 shadow-lg backdrop-blur-md",
            title: "font-medium",
            description: "text-muted-foreground",
          },
        }}
      />
    </>
  );
}
