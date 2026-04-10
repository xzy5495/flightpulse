"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { DealCard } from "@/components/deal-card";
import type { FlightDeal } from "@/types";

export interface AnimatedDealGridProps {
  deals: FlightDeal[];
  onOpenDetail: (deal: FlightDeal) => void;
  className?: string;
}

export function AnimatedDealGrid({
  deals,
  onOpenDetail,
  className,
}: AnimatedDealGridProps) {
  return (
    <LayoutGroup>
      <ul
        className={
          className ??
          "mt-8 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        <AnimatePresence mode="popLayout">
          {deals.map((deal) => (
            <motion.li
              key={deal.id}
              layout
              initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, scale: 0.98, filter: "blur(2px)" }}
              transition={{
                type: "spring",
                stiffness: 420,
                damping: 34,
                mass: 0.85,
              }}
              className="min-w-0 [contain:layout]"
            >
              <DealCard deal={deal} onOpenDetail={onOpenDetail} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </LayoutGroup>
  );
}
