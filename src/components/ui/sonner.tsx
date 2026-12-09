import { Toaster as Sonner } from "sonner";
import type { CSSProperties } from "react";

type ToasterProps = React.ComponentProps<typeof Sonner>;

/** Notificações discretas: painel com linha fina, texto pequeno e uma ação opcional. */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      closeButton={false}
      style={
        {
          "--normal-bg": "var(--card)",
          "--normal-text": "var(--foreground)",
          "--normal-border": "var(--border-strong)",
          "--border-radius": "8px",
          "--success-bg": "var(--card)",
          "--success-text": "var(--foreground)",
          "--success-border": "var(--border-strong)",
          "--error-bg": "var(--card)",
          "--error-text": "var(--foreground)",
          "--error-border": "var(--border-strong)",
          fontFamily: "var(--font-sans)",
        } as CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "group toast !shadow-lg !text-sm !gap-3 !p-3.5",
          title: "!font-medium",
          description: "!text-muted-foreground !text-xs",
          icon: "!m-0",
          actionButton:
            "!h-8 !rounded-md !bg-brand !px-3 !text-xs !font-medium !text-brand-foreground hover:!bg-brand-hover",
          cancelButton: "!bg-muted !text-muted-foreground",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
