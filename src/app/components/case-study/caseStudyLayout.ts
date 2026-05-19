/** Shared editorial page tokens — cases (reference), services, enterprises, contact */
import { buttonVariants } from "../ui/button";

export const CASE_CONTAINER = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8";
export const CASE_SECTION = "py-14 sm:py-16 lg:py-20";
export const CASE_PAGE_BG = "bg-[#f8f9fb]";
export const CASE_SURFACE = "bg-white";

export const CASE_SERIF = "font-[Cormorant_Garamond,Georgia,serif] text-brand-navy tracking-tight";
export const CASE_SANS = "font-sans text-neutral-600";
export const CASE_EYEBROW =
  "text-[11px] font-semibold tracking-[0.18em] uppercase text-brand-gold-muted";
export const CASE_LEAD = "text-base sm:text-[17px] text-neutral-600 leading-[1.75]";

/** shadcn Button `brand` / `brandOutline` + pill size — keep class strings for legacy `<a>` / `<Link>` */
export const CASE_BTN_PRIMARY = buttonVariants({ variant: "brand", size: "pill" });
export const CASE_BTN_SECONDARY = buttonVariants({ variant: "brandOutline", size: "pill" });

export const CASE_NAV_ITEM =
  "w-full text-left rounded-2xl border px-4 py-3.5 transition-[background-color,border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2";

export const CASE_NAV_ACTIVE =
  "bg-white border-brand-gold/40 shadow-[0_4px_20px_-8px_rgba(28,38,64,0.12)]";
export const CASE_NAV_IDLE =
  "bg-transparent border-transparent hover:bg-white/70 hover:border-black/[0.06]";

export function splitCaseHeaderTitle(title: string): { prefix: string; company: string } {
  const match = title.match(/^([^:：]+[:：]\s*)(.+)$/);
  if (match) return { prefix: match[1], company: match[2] };
  return { prefix: "", company: title };
}

export function caseIndexLabel(index: number): string {
  return String(index + 1).padStart(2, "0");
}
