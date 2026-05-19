import { cn } from "../ui/utils";
import { CONTACT_DISPLAY, CONTACT_EYEBROW } from "./contactLayout";

type Props = {
  step: string;
  title: string;
  lead?: string;
  id?: string;
  className?: string;
  align?: "left" | "center";
};

export default function ContactSectionHeader({
  step,
  title,
  lead,
  id,
  className = "",
  align = "left",
}: Props) {
  const isCenter = align === "center";

  return (
    <header
      id={id}
      className={cn(
        "max-w-2xl",
        isCenter && "mx-auto w-full text-center flex flex-col items-center",
        className,
      )}
    >
      <div
        className={cn("h-0.5 rounded-full bg-brand-gold mb-5", isCenter ? "w-10" : "w-8")}
        aria-hidden
      />
      <p className={CONTACT_EYEBROW}>{step}</p>
      <h2
        className={cn(
          "mt-2",
          CONTACT_DISPLAY,
          "text-[clamp(1.625rem,3.2vw,2.125rem)] font-semibold leading-[1.12]",
          isCenter && "text-center",
        )}
      >
        {title}
      </h2>
      {lead ? (
        <p
          className={cn(
            "mt-3 text-[15px] sm:text-base text-neutral-600 leading-[1.65] max-w-prose",
            isCenter && "mx-auto text-center",
          )}
        >
          {lead}
        </p>
      ) : null}
    </header>
  );
}
