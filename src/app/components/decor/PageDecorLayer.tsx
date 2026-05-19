import { cn } from "../ui/utils";
import {
  DecorBlob,
  DecorBridge,
  DecorCompass,
  DecorDotGrid,
  DecorFactory,
  DecorGrowthArc,
  DecorHandshake,
  DecorNetworkMesh,
  DecorThreeStages,
} from "./OlinkDecorSvgs";

export type PageDecorVariant =
  | "home-stages"
  | "home-hubs"
  | "home-eco"
  | "home-dilemma"
  | "services"
  | "cases"
  | "contact"
  | "team"
  | "enterprises"
  | "not-found";

type ElementKey = "blob" | "arc" | "mesh" | "bridge" | "stages" | "dots" | "compass" | "factory" | "handshake";

type Props = {
  variant: PageDecorVariant;
  className?: string;
};

const VARIANT_CONFIG: Record<PageDecorVariant, { color: string; elements: ElementKey[] }> = {
  "home-stages": { color: "text-brand-gold", elements: ["blob", "stages", "arc"] },
  "home-hubs": { color: "text-brand-navy", elements: ["mesh", "blob", "dots"] },
  "home-eco": { color: "text-brand-gold-muted", elements: ["mesh", "arc"] },
  "home-dilemma": { color: "text-brand-gold", elements: ["arc", "dots", "mesh"] },
  services: { color: "text-brand-navy", elements: ["stages", "mesh", "factory"] },
  cases: { color: "text-brand-gold", elements: ["arc", "blob", "compass"] },
  contact: { color: "text-brand-gold-muted", elements: ["bridge", "handshake", "blob"] },
  team: { color: "text-brand-navy", elements: ["arc", "blob", "compass"] },
  enterprises: { color: "text-brand-navy", elements: ["factory", "mesh", "compass"] },
  "not-found": { color: "text-brand-gold-muted", elements: ["dots", "arc"] },
};

export default function PageDecorLayer({ variant, className }: Props) {
  const { color, elements } = VARIANT_CONFIG[variant];

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", color, className)} aria-hidden>
      {elements.includes("blob") ? (
        <DecorBlob className="absolute -right-20 -top-24 h-[min(420px,55vw)] w-[min(420px,55vw)]" />
      ) : null}
      {elements.includes("stages") ? (
        <DecorThreeStages className="absolute -left-8 top-8 h-40 w-52 opacity-80 sm:h-48 sm:w-60" />
      ) : null}
      {elements.includes("arc") ? (
        <DecorGrowthArc className="absolute right-4 bottom-4 h-32 w-44 opacity-90 sm:h-40 sm:w-52" />
      ) : null}
      {elements.includes("mesh") ? (
        <DecorNetworkMesh className="absolute -right-12 bottom-0 h-48 w-48 opacity-70 sm:h-56 sm:w-56" />
      ) : null}
      {elements.includes("bridge") ? (
        <DecorBridge className="absolute left-0 bottom-8 h-28 w-full max-w-md opacity-80" />
      ) : null}
      {elements.includes("dots") ? (
        <DecorDotGrid className="absolute left-4 top-12 h-32 w-32 opacity-60" />
      ) : null}
      {elements.includes("compass") ? (
        <DecorCompass className="absolute -right-6 top-16 h-40 w-40 opacity-50" />
      ) : null}
      {elements.includes("factory") ? (
        <DecorFactory className="absolute -left-4 bottom-12 h-24 w-64 opacity-70 max-w-[85%]" />
      ) : null}
      {elements.includes("handshake") ? (
        <DecorHandshake className="absolute right-8 top-1/3 h-24 w-40 opacity-60" />
      ) : null}
    </div>
  );
}
