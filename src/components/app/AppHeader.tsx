import { Moon, Sun } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Hint } from "@/components/converter/Hint";

interface AppHeaderProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  /** Largura máxima do conteúdo; a tela de conversão usa mais espaço. */
  wide?: boolean;
}

/** Cabeçalho único do app: marca, identificação do produto, estado de privacidade e tema. */
export function AppHeader({ theme, onToggleTheme, wide }: AppHeaderProps) {
  const next = theme === "dark" ? "claro" : "escuro";
  return (
    <header className="sticky top-0 z-30 border-b bg-background">
      <a
        href="#conteudo"
        className="sr-only rounded-md bg-card px-3 py-2 text-sm font-medium text-foreground focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:border focus:border-border-strong"
      >
        Pular para o conteúdo
      </a>
      <div
        className={`mx-auto flex h-14 items-center justify-between px-4 sm:px-6 ${wide ? "max-w-[1680px]" : "max-w-[1200px] 2xl:max-w-[1360px]"}`}
      >
        <a
          href="/"
          className="flex h-11 items-center gap-3 rounded-md"
          aria-label="mkd, arquivos para Markdown. Voltar ao início"
        >
          <Logo />
          <span className="hidden border-l pl-3 text-sm text-muted-foreground sm:inline">
            arquivos para Markdown
          </span>
        </a>
        <div className="flex items-center gap-1">
          <span className="mr-2 hidden items-center gap-2 text-xs text-muted-foreground md:flex">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-success" />
            Conversão local, sem envio de arquivos
          </span>
          <Hint label={`Tema ${next}`}>
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleTheme}
              aria-label={`Usar tema ${next}`}
            >
              {theme === "dark" ? <Sun /> : <Moon />}
            </Button>
          </Hint>
        </div>
      </div>
    </header>
  );
}
