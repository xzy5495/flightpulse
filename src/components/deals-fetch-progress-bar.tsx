"use client";

import { useIsFetching } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";

/**
 * 特价数据拉取时在顶栏下方显示细微进度感（与路由 TopLoader 区分）。
 */
export function DealsFetchProgressBar() {
  const n = useIsFetching({ queryKey: ["deals"] });
  const active = n > 0;

  return (
    <AnimatePresence>
      {active ? (
        <motion.div
          key="deals-fetch"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none fixed left-0 right-0 top-14 z-[60] h-[2px] overflow-hidden bg-slate-200/30 dark:bg-slate-700/40"
          aria-hidden
        >
          <motion.div
            className="h-full w-1/3 bg-gradient-to-r from-transparent via-[#38BDF8] to-transparent"
            animate={{ x: ["-100%", "400%"] }}
            transition={{
              duration: 1.35,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
