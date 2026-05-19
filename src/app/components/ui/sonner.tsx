"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

/** Sonner host for toast(); matches light branded UI (Vite SPA — no next-themes provider). */
function Toaster({ theme = "light", ...props }: ToasterProps) {
  return (
    <Sonner
      theme={theme}
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
}

export { Toaster };
