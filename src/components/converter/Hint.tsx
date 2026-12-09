import type { ReactElement } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/**
 * Dica curta para botões que só têm ícone. Complementa o aria-label (que continua
 * obrigatório): no toque não existe "passar o mouse", então nada essencial fica só aqui.
 */
export function Hint({ label, children }: { label: string; children: ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent className="bg-foreground text-background">{label}</TooltipContent>
    </Tooltip>
  );
}
