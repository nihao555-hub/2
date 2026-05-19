import { toast } from "sonner";
import type { TFunction } from "i18next";

export async function copyToClipboard(text: string, t: TFunction, label?: string): Promise<void> {
  const value = text.trim();
  try {
    await navigator.clipboard.writeText(value);
    toast.success(t("contact.copySuccess", { label: label ?? value }));
  } catch {
    toast.info(t("contact.copyManual"), {
      description: value,
      duration: 8000,
    });
  }
}
