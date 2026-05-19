import { Box } from "@wix/design-system";
import { CASE_DISPLAY, CASE_EYEBROW } from "./caseStudyLayout";

type Props = {
  step: string;
  title: string;
  lead?: string;
  className?: string;
};

export default function CaseSectionHeader({ step, title, lead, className = "" }: Props) {
  return (
    <Box direction="vertical" gap="SP3" className={`max-w-2xl ${className}`}>
      <div className="h-0.5 w-8 rounded-full bg-brand-gold" aria-hidden />
      <p className={CASE_EYEBROW}>{step}</p>
      <h2 className={`${CASE_DISPLAY} text-[clamp(1.5rem,3vw,2rem)] font-semibold leading-[1.12]`}>{title}</h2>
      {lead ? <p className="text-[15px] text-neutral-600 leading-[1.65]">{lead}</p> : null}
    </Box>
  );
}
