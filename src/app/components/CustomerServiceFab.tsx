import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { Button, Input } from "@wix/design-system";
import { MessageCircle, Send, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { tArray } from "../../i18n/safeT";
import { toast } from "sonner";
import { AnimatePresence, motion } from "motion/react";
import BrandLogo from "./BrandLogo";
import AdvisorContactStrip from "./AdvisorContactStrip";
import LineScanConnectCard from "./LineScanConnectCard";
import { useSiteSettings } from "../contexts/SiteSettingsContext";
import { buildLineAddFriendUrl } from "../../lib/line/addFriend";
import { submitChatLead, isLeadStorageEnabled } from "../../lib/leads";
import { isValidLeadPhone, normalizePhoneForLead, OPEN_SUPPORT_CHAT_EVENT } from "../../lib/chatLead";

type ChatMsg = { id: string; role: "bot" | "user"; text: string };

function chatPanelWidthVar() {
  return "min(100vw - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px) - 1rem, 380px)";
}

export default function CustomerServiceFab() {
  const { t, i18n } = useTranslation();
  const { settings } = useSiteSettings();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [leadSent, setLeadSent] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const botLines = useMemo(
    () => tArray<string>(t, "chat.lines"),
    [t, i18n.language],
  );

  useEffect(() => {
    setMessages([]);
    setLeadSent(false);
  }, [i18n.language]);

  useEffect(() => {
    if (!open) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let acc = 420;
    botLines.forEach((text, i) => {
      timers.push(
        window.setTimeout(() => {
          setMessages((prev) => {
            const id = `intro-${i}-${i18n.language}`;
            if (prev.some((p) => p.id === id)) return prev;
            return [...prev, { id, role: "bot", text }];
          });
        }, acc),
      );
      acc += 1120;
    });
    return () => timers.forEach(clearTimeout);
  }, [open, botLines, i18n.language]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const open = () => setOpen(true);
    window.addEventListener(OPEN_SUPPORT_CHAT_EVENT, open);
    return () => window.removeEventListener(OPEN_SUPPORT_CHAT_EVENT, open);
  }, []);

  const handleQuickLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    const p = normalizePhoneForLead(phone);
    if (!n) {
      toast.error(t("chat.toastNeedName"));
      return;
    }
    if (!isValidLeadPhone(p)) {
      toast.error(t("chat.toastBadPhone"));
      return;
    }
    if (isLeadStorageEnabled()) {
      const result = await submitChatLead(n, p);
      if (!result.ok) {
        toast.error(t("chat.toastSaveErr"));
        return;
      }
    }
    setLeadSent(true);
    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, role: "user", text: t("chat.userLine", { name: n, phone: p }) },
      { id: `bot-thanks-${Date.now()}`, role: "bot", text: t("chat.thanks") },
    ]);
    toast.success(t("chat.toastSubmitted"));
    setName("");
    setPhone("");
  };

  const fabBottom = "max(1rem, env(safe-area-inset-bottom, 0.75rem))";
  const fabRight = "max(1rem, env(safe-area-inset-right, 0.75rem))";
  const hasLineQr = Boolean(
    buildLineAddFriendUrl(settings.line_id || import.meta.env.VITE_LINE_ID || ""),
  );

  return (
    <div
      className="fixed z-[100] flex flex-col items-end gap-2 pointer-events-none"
      style={{
        bottom: fabBottom,
        right: fabRight,
        left: "max(1rem, env(safe-area-inset-left, 0.75rem))",
      }}
    >
      <AnimatePresence>
        {open ? (
          <motion.div
            key="chat-panel"
            initial={{ opacity: 0, y: 14, scale: 0.96, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 10, scale: 0.98, filter: "blur(2px)" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex flex-col rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-slate-900 origin-bottom-right w-full ml-auto overscroll-contain [-webkit-overflow-scrolling:touch]"
            style={{
              width: chatPanelWidthVar(),
              maxHeight:
                "min(72dvh, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 5.5rem))",
            }}
          >
            <div className="shrink-0 bg-brand-navy text-white px-3 sm:px-4 py-2.5 sm:py-3">
              <div className="flex items-start gap-2.5">
                <BrandLogo
                  variant="icon"
                  className="h-10 w-10 shrink-0 rounded-full ring-2 ring-white/20 bg-white/95 object-contain p-1"
                />
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="font-semibold text-sm truncate">{t("chat.headerTitle")}</p>
                  <p className="text-xs text-white/75 truncate">{t("chat.headerSub")}</p>
                  <AdvisorContactStrip variant="header" />
                </div>
                <button
                  type="button"
                  aria-label={t("chat.closeChat")}
                  onClick={() => setOpen(false)}
                  className="p-2 min-h-[44px] min-w-[44px] rounded-lg hover:bg-white/10 text-white/90 shrink-0 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-gold -mr-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div
              ref={scrollRef}
              className="flex-1 min-h-0 overflow-y-auto px-3 py-3 sm:py-4 space-y-3 bg-slate-50 touch-pan-y"
            >
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[min(85%,280px)] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                      m.role === "user"
                        ? "bg-brand-gold text-brand-surface rounded-br-md"
                        : "bg-white border border-slate-200 text-slate-800 rounded-bl-md"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 bg-white p-3 shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:pb-3 space-y-3">
              {hasLineQr ? (
                <div className="rounded-xl border border-[#06C755]/20 bg-[#06C755]/5 p-3">
                  <LineScanConnectCard compact />
                </div>
              ) : null}
              {!leadSent ? (
                <form onSubmit={handleQuickLead}>
                  <div className="flex flex-col gap-3">
                    <p className="text-xs text-slate-500 px-0.5">{t("chat.formHint")}</p>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:gap-2">
                      <div className="w-full sm:flex-1 min-w-0">
                        <Input
                          id="chat-lead-name"
                          name="chat-name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={t("chat.phName")}
                          size="medium"
                          border="round"
                          ariaLabel={t("chat.phName")}
                        />
                      </div>
                      <div className="w-full sm:flex-[1.15] min-w-0">
                        <Input
                          id="chat-lead-phone"
                          name="chat-phone"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder={t("chat.phPhone")}
                          size="medium"
                          border="round"
                          type="tel"
                          inputmode="tel"
                          ariaLabel={t("chat.phPhone")}
                        />
                      </div>
                    </div>
                    <Button type="submit" skin="standard" priority="primary" size="medium" fullWidth>
                      <span className="inline-flex items-center justify-center gap-2">
                        <Send className="w-4 h-4 shrink-0" aria-hidden />
                        {t("chat.submitLead")}
                      </span>
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{t("chat.addChannelsTitle")}</p>
                    <p className="text-xs text-slate-500 mt-0.5 mb-3">{t("chat.addChannelsSub")}</p>
                    <AdvisorContactStrip variant="panel" />
                  </div>
                  <Link
                    to="/contact#direct-contact"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-center min-h-[44px] w-full text-center rounded-[10px] border border-slate-300 text-sm font-medium text-brand-navy hover:bg-slate-50 transition-colors px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"
                  >
                    {t("chat.linkMember")}
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.button
        type="button"
        data-testid="customer-service-fab"
        aria-label={open ? t("chat.fabClose") : t("chat.fabOpen")}
        onClick={() => setOpen((o) => !o)}
        className="pointer-events-auto flex h-14 w-14 min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-brand-gold text-brand-surface shadow-lg hover:bg-brand-gold-hover transition-colors ring-4 ring-white/90 shrink-0 self-end focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/90 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent focus-visible:ring-brand-gold"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: "spring", stiffness: 460, damping: 22 }}
      >
        <MessageCircle className="w-7 h-7" strokeWidth={2} />
      </motion.button>
    </div>
  );
}
