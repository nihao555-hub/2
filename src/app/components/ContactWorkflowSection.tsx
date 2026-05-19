import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { Button } from "./ui/button";
import OlinkWorkflowInfographic from "./contact/OlinkWorkflowInfographic";
import { CONTACT_CONTAINER, CONTACT_SECTION, CONTACT_SURFACE_SOFT } from "./contact/contactLayout";
import { fadeStaggerItem, viewportOnce } from "../motion/presets";

type Props = { onScrollToForm: () => void };

export default function ContactWorkflowSection({ onScrollToForm }: Props) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="contact-journey"
      className={`scroll-mt-[calc(5rem+env(safe-area-inset-top,0px)+1rem)] ${CONTACT_SECTION} ${CONTACT_SURFACE_SOFT}`}
    >
      <div className={CONTACT_CONTAINER}>
        <OlinkWorkflowInfographic />

        <motion.div
          variants={reduceMotion ? undefined : fadeStaggerItem}
          initial={reduceMotion ? false : "hidden"}
          whileInView={reduceMotion ? undefined : "visible"}
          viewport={viewportOnce}
          className="mt-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2"
        >
          <p className="text-sm text-neutral-600 leading-[1.6] max-w-lg">{t("contact.workflow.ctaLead")}</p>
          <Button type="button" variant="brand" size="pill" className="shrink-0" onClick={onScrollToForm}>
            {t("contact.workflow.ctaButton")}
            <ArrowDown className="w-4 h-4 opacity-80" aria-hidden />
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
