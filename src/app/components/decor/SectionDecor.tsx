import { cn } from "../ui/utils";
import DecorAmbient, { type AmbientPreset } from "./DecorAmbient";
import DecorRasterAccent, { type DecorRasterId } from "./DecorRasterAccent";
import PageDecorLayer, { type PageDecorVariant } from "./PageDecorLayer";

const DEFAULT_RASTER: Partial<Record<PageDecorVariant, DecorRasterId>> = {
  "home-stages": "home-stages",
  "home-eco": "home-eco",
  "home-dilemma": "home-dilemma",
  services: "services",
  cases: "cases",
  contact: "contact",
  team: "team",
  enterprises: "enterprises",
  "not-found": "not-found",
};

type Props = {
  variant: PageDecorVariant;
  raster?: DecorRasterId | false;
  rasterClassName?: string;
  ambient?: AmbientPreset | false;
  ambientMode?: "orbs" | "dots" | "lines" | "full";
  className?: string;
};

export default function SectionDecor({
  variant,
  raster,
  rasterClassName,
  ambient = "light",
  ambientMode = "orbs",
  className,
}: Props) {
  const rasterId = raster === false ? undefined : raster ?? DEFAULT_RASTER[variant];

  return (
    <>
      {ambient ? <DecorAmbient preset={ambient} mode={ambientMode} className={className} /> : null}
      <PageDecorLayer variant={variant} className={className} />
      {rasterId ? (
        <DecorRasterAccent
          id={rasterId}
          className={cn(
            "absolute right-0 top-0 hidden md:block h-48 w-48 lg:h-56 lg:w-56 opacity-[0.38] mix-blend-multiply",
            rasterClassName,
          )}
        />
      ) : null}
    </>
  );
}
