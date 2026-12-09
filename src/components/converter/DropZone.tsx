import { forwardRef, useCallback, useImperativeHandle, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { useModKey } from "@/hooks/use-mod-key";
import { cn } from "@/lib/utils";

export interface DropZoneHandle {
  /** Abre o seletor de arquivos do sistema. */
  open: () => void;
}

interface DropZoneProps {
  accept: string;
  onFiles: (files: File[]) => void;
  /** `hero`: área principal da página inicial. `compact`: botão para adicionar mais arquivos. */
  variant?: "hero" | "compact";
  /** Há arquivos sendo arrastados sobre a página (o evento vem de fora da área). */
  dragging?: boolean;
  className?: string;
}

/**
 * Área de envio. Estados: padrão, arrastando (por cima da área ou da página inteira) e foco.
 * O botão "Escolher arquivos" é o único controle focável: teclado e leitor de tela usam ele.
 */
export const DropZone = forwardRef<DropZoneHandle, DropZoneProps>(function DropZone(
  { accept, onFiles, variant = "hero", dragging = false, className },
  ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const mod = useModKey();
  const active = dragging || over;

  const open = useCallback(() => inputRef.current?.click(), []);
  useImperativeHandle(ref, () => ({ open }), [open]);

  const handle = (list: FileList | null) => {
    if (list && list.length) onFiles(Array.from(list));
  };

  const input = (
    <input
      ref={inputRef}
      type="file"
      multiple
      accept={accept}
      className="hidden"
      tabIndex={-1}
      aria-hidden
      onChange={(e) => {
        handle(e.target.files);
        e.target.value = "";
      }}
    />
  );

  const dnd = {
    "data-dropzone": true,
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      setOver(true);
    },
    onDragLeave: (e: React.DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setOver(false);
      handle(e.dataTransfer.files);
    },
  };

  if (variant === "compact") {
    return (
      <div {...dnd} className={className}>
        <button
          type="button"
          onClick={open}
          className={cn(
            "flex h-10 w-full items-center justify-center gap-2 rounded-md border border-dashed text-sm font-medium transition-colors duration-150 max-sm:h-11 pointer-coarse:h-11",
            active
              ? "border-brand bg-brand-soft text-brand-text"
              : "border-input text-muted-foreground hover:border-foreground hover:bg-accent hover:text-foreground",
          )}
        >
          <Plus className="h-4 w-4" aria-hidden />
          {active ? "Solte para adicionar" : "Adicionar arquivos"}
        </button>
        {input}
      </div>
    );
  }

  return (
    <div
      {...dnd}
      onClick={(e) => {
        // Clique em qualquer ponto vazio da área também abre o seletor (só com mouse).
        if (!(e.target as HTMLElement).closest("button, kbd")) open();
      }}
      className={cn(
        "flex flex-col items-center justify-center gap-5 rounded-lg border px-6 py-14 text-center transition-colors duration-150 max-sm:px-4 max-sm:py-8 lg:py-16",
        active ? "border-brand bg-brand-soft" : "border-border-strong bg-card hover:border-faint",
        // No toque não existe "arrastar": a área vira só o botão.
        "pointer-coarse:cursor-default pointer-coarse:gap-3 pointer-coarse:border-0 pointer-coarse:bg-transparent pointer-coarse:p-0 pointer-coarse:hover:border-0",
        className,
      )}
    >
      <div className="space-y-1.5 pointer-coarse:hidden">
        <p className="font-serif text-xl font-medium tracking-tight sm:text-2xl">
          {active ? "Solte para converter" : "Solte os arquivos aqui"}
        </p>
        <p className="text-sm text-muted-foreground">
          {active ? "Os arquivos não saem do seu computador." : "ou escolha no seu computador"}
        </p>
      </div>
      <Button size="lg" onClick={open} className="max-sm:w-full pointer-coarse:w-full">
        Escolher arquivos
      </Button>
      <p className="hidden items-center gap-1.5 text-xs text-muted-foreground pointer-fine:flex">
        Também dá para colar um trecho com <Kbd>{mod}</Kbd>
        <span aria-hidden>+</span>
        <Kbd>V</Kbd>
      </p>
      {input}
    </div>
  );
});
