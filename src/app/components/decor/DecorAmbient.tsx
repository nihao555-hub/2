import { cn } from "../ui/utils";

export type AmbientPreset = "light" | "warm" | "dark";

type Props = {
  preset?: AmbientPreset;
  /** dot grid | line grid | soft orbs | all */
  mode?: "orbs" | "dots" | "lines" | "full";
  className?: string;
};

const ORB_BY_PRESET: Record<AmbientPreset, { a: string; b: string }> = {
  light: { a: "bg-brand-gold/[0.07]", b: "bg-[#1e4a8c]/[0.05]" },
  warm: { a: "bg-brand-gold/[0.1]", b: "bg-[#c1a067]/[0.06]" },
  dark: { a: "bg-brand-gold/[0.12]", b: "bg-white/[0.04]" },
};

/**
 * Non-illustration decor: CSS gradients, grids, blur orbs (zero image weight).
 */
export default function DecorAmbient({ preset = "light", mode = "full", className }: Props) {
  const orbs = ORB_BY_PRESET[preset];

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden>
      {(mode === "orbs" || mode === "full") && (
        <>
          <div className={cn("absolute -right-16 top-0 h-64 w-64 rounded-full blur-3xl", orbs.a)} />
          <div className={cn("absolute -left-12 bottom-0 h-56 w-56 rounded-full blur-3xl", orbs.b)} />
        </>
      )}
      {(mode === "dots" || mode === "full") && (
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            color: preset === "dark" ? "rgba(255,255,255,0.06)" : "rgba(28,38,64,0.06)",
          }}
        />
      )}
      {(mode === "lines" || mode === "full") && (
        <div
          className="absolute inset-0 opacity-[0.2]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(28,38,64,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(28,38,64,0.05) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      )}
    </div>
  );
}
