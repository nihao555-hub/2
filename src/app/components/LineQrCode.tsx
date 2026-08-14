import { useMemo } from "react";
import { renderSVG } from "uqr";

type Props = {
  value: string;
  label: string;
  className?: string;
};

export default function LineQrCode({ value, label, className = "" }: Props) {
  const svg = useMemo(() => renderSVG(value, { ecc: "M", border: 2 }), [value]);

  return (
    <figure className={className}>
      <div
        className="mx-auto aspect-square w-[220px] max-w-full rounded-xl border border-black/[0.06] bg-white p-3 [&>svg]:h-full [&>svg]:w-full"
        role="img"
        aria-label={label}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <figcaption className="mt-3 text-center text-xs leading-relaxed text-neutral-500">{label}</figcaption>
    </figure>
  );
}
