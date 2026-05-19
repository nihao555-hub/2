import { cn } from "../ui/utils";

export const DECOR_RASTER_IDS = [
  "home-stages",
  "home-eco",
  "home-dilemma",
  "services",
  "cases",
  "contact",
  "team",
  "enterprises",
  "not-found",
] as const;

export type DecorRasterId = (typeof DECOR_RASTER_IDS)[number];

const RASTER: Record<DecorRasterId, string> = {
  "home-stages": "/assets/decor/decor-home-stages.png",
  "home-eco": "/assets/decor/decor-eco.png",
  "home-dilemma": "/assets/decor/decor-dilemma.png",
  services: "/assets/decor/decor-services.png",
  cases: "/assets/decor/decor-cases.png",
  contact: "/assets/decor/decor-contact.png",
  team: "/assets/decor/decor-team.png",
  enterprises: "/assets/decor/decor-enterprises.png",
  "not-found": "/assets/decor/decor-not-found.png",
};

type Props = {
  id: DecorRasterId;
  className?: string;
};

/** Optional PNG line-art (from npm run generate:decor). Hidden if file missing. */
export default function DecorRasterAccent({ id, className }: Props) {
  const src = RASTER[id];

  return (
    <img
      src={src}
      alt=""
      aria-hidden
      className={cn("pointer-events-none select-none object-contain", className)}
      loading="lazy"
      onError={(e) => {
        (e.target as HTMLImageElement).style.display = "none";
      }}
    />
  );
}
