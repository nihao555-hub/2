import type { CaseShowcase } from "./CaseStudyShowcaseBlock";
import { CASE_NAV_ACTIVE, CASE_NAV_IDLE, CASE_NAV_ITEM, CASE_SERIF, caseIndexLabel } from "./caseStudyLayout";

type TabItem = { id: string; label: string; showcase: CaseShowcase };

type Props = {
  items: TabItem[];
  activeId: string;
  onSelect: (id: string) => void;
  ariaLabel: string;
};

export default function CaseStudyNav({ items, activeId, onSelect, ariaLabel }: Props) {
  return (
    <>
      {/* Desktop: vertical list */}
      <nav className="hidden lg:flex flex-col gap-2" aria-label={ariaLabel}>
        {items.map((item, index) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelect(item.id)}
              className={`${CASE_NAV_ITEM} ${active ? CASE_NAV_ACTIVE : CASE_NAV_IDLE}`}
            >
              <span className="text-[10px] font-semibold tracking-widest text-brand-gold-muted tabular-nums">
                {caseIndexLabel(index)}
              </span>
              <span className={`mt-1 block ${CASE_SERIF} text-base font-semibold leading-snug`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Mobile: horizontal chips */}
      <div
        className="lg:hidden flex gap-2 overflow-x-auto pb-1 snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label={ariaLabel}
      >
        {items.map((item, index) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelect(item.id)}
              className={`snap-start shrink-0 min-h-[44px] px-5 rounded-full text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 ${
                active
                  ? "bg-brand-navy text-white shadow-[0_4px_14px_-4px_rgba(28,38,64,0.35)]"
                  : "bg-white text-neutral-600 border border-black/[0.08] hover:border-brand-navy/20"
              }`}
            >
              <span className="tabular-nums text-brand-gold/90 mr-1.5 text-xs">{caseIndexLabel(index)}</span>
              {item.label}
            </button>
          );
        })}
      </div>
    </>
  );
}
