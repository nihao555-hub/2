import { useMemo } from "react";
import { renderSVG } from "uqr";

type Props = {
  value: string;
  label: string;
  className?: string;
  size?: number;
};

export default function LineQrCode({ value, label, className = "", size = 220 }: Props) {
  const svg = useMemo(() => renderSVG(value, { ecc: "M", border: 2 }), [value]);

  return (
    <figure className={className}>
      <div
        className="mx-auto aspect-square max-w-full rounded-xl border border-black/[0.06] bg-white p-2 [&>svg]:h-full [&>svg]:w-full"
        style={{ width: size }}
        role="img"
        aria-label={label}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      {label ? (
        <figcaption className="mt-2 text-center text-xs leading-relaxed text-neutral-500">{label}</figcaption>
      ) : null}
    </figure>
  );
}
