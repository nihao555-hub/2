import type { ReactNode } from "react";

type Variant = "start" | "middle" | "end";

const CLIP: Record<Variant, string> = {
  start: "polygon(0 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 0 100%)",
  middle: "polygon(0 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 0 100%, 14px 50%)",
  end: "polygon(14px 0, 100% 0, 100% 100%, 14px 100%, 0 50%)",
};

type Props = {
  variant: Variant;
  children: ReactNode;
  className?: string;
};

export default function WorkflowChevron({ variant, children, className = "" }: Props) {
  return (
    <div
      className={`flex flex-1 min-w-0 items-center justify-center bg-brand-navy text-white text-center px-4 sm:px-5 py-3.5 sm:py-4 text-xs sm:text-sm font-semibold leading-snug ${className}`}
      style={{ clipPath: CLIP[variant] }}
    >
      <span className="max-w-[11rem] sm:max-w-none">{children}</span>
    </div>
  );
}
