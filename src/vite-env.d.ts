/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** POST JSON body as ContactFormData when set (e.g. Formspree, serverless function). */
  readonly VITE_CONTACT_FORM_ENDPOINT?: string;
  /** WhatsApp number with country code, digits only (e.g. 66812345678). */
  readonly VITE_WHATSAPP_NUMBER?: string;
  /** LINE official ID (with or without @). */
  readonly VITE_LINE_ID?: string;
  /** WeChat add-friend URL (https://u.wechat.com/…) or short id segment. */
  readonly VITE_WECHAT_URL?: string;
  readonly VITE_WECHAT_ID?: string;
  /** Optional QR image in /public, e.g. /wechat-qr.png */
  readonly VITE_WECHAT_QR_IMAGE?: string;
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  /** LIFF ID for in-LINE embedded login (LINE Login channel → LIFF tab). */
  readonly VITE_LINE_LIFF_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
