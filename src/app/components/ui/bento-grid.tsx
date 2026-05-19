import type { ReactNode } from "react";
import { cn } from "./utils";

export type BentoItem = {
  title: string;
  description: string;
  icon: ReactNode;
  tone?: "blue" | "gold";
  colSpan?: 1 | 2;
};

type BentoGridProps = {
  items: BentoItem[];
  className?: string;
};

const toneRing = {
  blue: "group-hover:ring-[#1e4a8c]/25",
  gold: "group-hover:ring-brand-gold/35",
};

const toneIconBg = {
  blue: "bg-gradient-to-br from-[#1e4a8c]/10 to-[#1e4a8c]/5 text-[#1e4a8c]",
  gold: "bg-gradient-to-br from-brand-gold/15 to-brand-gold/5 text-[#8a6b3a]",
};

export function BentoGrid({ items, className }: BentoGridProps) {
  return (
    <div className={cn("grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-4 lg:gap-4 lg:p-8", className)}>
      {items.map((item, index) => (
        <article
          key={item.title}
          className={cn(
            "group relative overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-5 transition-all duration-300",
            "hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-24px_rgba(15,39,68,0.2)] hover:ring-1",
            toneRing[item.tone ?? (index % 2 === 0 ? "blue" : "gold")],
            item.colSpan === 2 && "sm:col-span-2",
          )}
        >
          <div
            className={cn(
              "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100",
            )}
            aria-hidden
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(193,160,103,0.08),transparent_55%)]" />
          </div>

          <div className="relative flex flex-col gap-3">
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-black/[0.04] transition-transform duration-300 group-hover:scale-105",
                toneIconBg[item.tone ?? (index % 2 === 0 ? "blue" : "gold")],
              )}
            >
              {item.icon}
            </div>
            <div>
              <h3 className="text-[15px] font-semibold leading-snug text-brand-navy">{item.title}</h3>
              <p className="mt-2 text-sm leading-[1.65] text-neutral-600">{item.description}</p>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
