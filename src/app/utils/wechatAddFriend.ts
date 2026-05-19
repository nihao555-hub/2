import { toast } from "sonner";
import type { TFunction } from "i18next";

/** Copy 微信号 and show add-friend steps (WeChat does not support reliable deep links for 微信号). */
export async function openWeChatAddFriend(wechatId: string, t: TFunction): Promise<void> {
  const id = wechatId.trim();
  try {
    await navigator.clipboard.writeText(id);
    toast.success(t("supportChannels.wechatCopied"), {
      description: t("supportChannels.wechatSteps", { id }),
      duration: 8000,
    });
  } catch {
    toast.info(t("supportChannels.wechatManualTitle"), {
      description: `${t("supportChannels.wechatSteps", { id })}\n\n${id}`,
      duration: 10000,
    });
  }
}
