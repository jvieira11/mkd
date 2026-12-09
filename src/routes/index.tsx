import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { registry } from "@/converters";
import { useConversions, type ConversionItem } from "@/hooks/use-conversions";
import { useGlobalFileInput, type FileSource } from "@/hooks/use-global-file-input";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useTheme } from "@/hooks/use-theme";
import { AppHeader } from "@/components/app/AppHeader";
import { Landing } from "@/components/home/Landing";
import { Workspace } from "@/components/workspace/Workspace";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

const DESCRIPTION =
  "Converta PDF (inclusive escaneado), imagens, Word, Google Docs, Excel, JSON e TXT para Markdown direto no navegador.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "mkd — Arquivos para Markdown" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "mkd — Arquivos para Markdown" },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: Index,
});

const ACCEPTED = "PDF, imagens, Word, OpenDocument, Excel, JSON, texto e HTML";
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function Index() {
  const { theme, toggle: onToggleTheme } = useTheme();
  const { items, addFiles, updateOptions, remove, clear, restore, retry } = useConversions();
  const [selectedId, setSelectedId] = useState<string>();
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Mantém sempre algum arquivo selecionado.
  useEffect(() => {
    if (!items.some((i) => i.id === selectedId) && items[0]) setSelectedId(items[0].id);
  }, [items, selectedId]);

  const onFiles = (files: File[], source: FileSource | "picker" = "picker") => {
    const supported = files.filter((f) => registry.find(f.name, f.type));
    const rejected = files.filter((f) => !registry.find(f.name, f.type));
    if (rejected.length) {
      const what =
        rejected.length === 1
          ? `“${rejected[0]!.name}” não é um formato aceito`
          : `${rejected.length} arquivos não são formatos aceitos`;
      if (!supported.length && items.length === 0) {
        // Na página inicial o erro fica à vista, ao lado da ação de tentar de novo.
        setUploadError(`${what}. Use ${ACCEPTED.replace("texto e HTML", "texto ou HTML")}.`);
      } else {
        toast.error(what, { description: `Aceitos: ${ACCEPTED}.` });
      }
    }
    if (!supported.length) return;
    setUploadError(null);
    const added = addFiles(supported);
    if (added[0]) setSelectedId(added[0].id);
    if (source === "paste") {
      toast.success("Conteúdo colado adicionado", {
        description: added.length === 1 ? added[0]!.file.name : `${added.length} itens`,
      });
    }
  };
  const { dragging } = useGlobalFileInput(onFiles);

  // Remoções sempre podem ser desfeitas.
  const removeWithUndo = (ids: string[]) => {
    const snapshot = items.filter((i) => ids.includes(i.id));
    if (!snapshot.length) return;
    ids.forEach(remove);
    toast(
      snapshot.length === 1
        ? `“${snapshot[0]!.file.name}” removido da lista`
        : `${snapshot.length} arquivos removidos da lista`,
      { action: { label: "Desfazer", onClick: () => restore(snapshot) }, duration: 6000 },
    );
  };
  const onClear = () => {
    const snapshot = clear();
    if (!snapshot.length) return;
    toast(plural(snapshot.length, "arquivo removido da lista", "arquivos removidos da lista"), {
      action: { label: "Desfazer", onClick: () => restore(snapshot) },
      duration: 6000,
    });
  };

  // Notificações discretas: erro de um arquivo e fim de um lote. Cada execução avisa uma vez.
  const notified = useRef(new Map<string, number>());
  const sawQueue = useRef(false);
  useEffect(() => {
    for (const it of items) {
      if (it.status === "error" && notified.current.get(it.id) !== it.rev) {
        notified.current.set(it.id, it.rev);
        toast.error(`Falha ao converter “${it.file.name}”`, {
          ...(it.error ? { description: it.error } : {}),
          action: { label: "Tentar de novo", onClick: () => void retry(it) },
          duration: 8000,
        });
      }
    }
    if (items.some((i) => i.status === "pending")) sawQueue.current = true;
    const settled =
      items.length > 1 && items.every((i) => i.status !== "pending" && i.status !== "converting");
    if (settled && sawQueue.current) {
      sawQueue.current = false;
      const ok = items.filter((i) => i.status === "done").length;
      const failed = items.filter((i) => i.status === "error").length;
      if (ok) {
        toast.success(`${plural(ok, "arquivo convertido", "arquivos convertidos")}`, {
          ...(failed ? { description: `${plural(failed, "com erro", "com erro")}.` } : {}),
        });
      }
    }
  }, [items, retry]);

  // Abaixo de 1024 px há uma barra de ações na base: as notificações ficam acima dela.
  const compact = useMediaQuery("(max-width: 1023px)");
  const toastOffset =
    items.length === 0
      ? 16
      : compact
        ? { bottom: 84, left: 16, right: 16 }
        : { bottom: 48, right: 16 }; // acima da barra de status
  const finished = items.filter((i) => i.status !== "pending" && i.status !== "converting").length;

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex min-h-dvh flex-col">
        <AppHeader theme={theme} onToggleTheme={onToggleTheme} wide={items.length > 0} />

        <p className="sr-only" aria-live="polite">
          {items.length ? `${finished} de ${items.length} arquivos processados.` : ""}
        </p>

        {dragging && items.length > 0 && (
          <div
            aria-hidden
            className="pointer-events-none fixed inset-0 z-50 grid place-content-center bg-background/85 p-6"
          >
            <div className="rounded-lg border border-brand bg-card px-10 py-8 text-center">
              <p className="font-serif text-xl font-medium">Solte para adicionar</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Os arquivos não saem do seu computador.
              </p>
            </div>
          </div>
        )}

        {items.length === 0 ? (
          <Landing
            accept={registry.acceptAttribute()}
            formats={registry
              .list()
              .map((c) => ({ id: c.id, label: c.label, extensions: [...c.extensions] }))}
            dragging={dragging}
            error={uploadError}
            onFiles={onFiles}
          />
        ) : (
          <Workspace
            items={items}
            currentId={selectedId}
            accept={registry.acceptAttribute()}
            dragging={dragging}
            onOpen={setSelectedId}
            onFiles={onFiles}
            onRemove={(id) => removeWithUndo([id])}
            onRemoveMany={removeWithUndo}
            onClear={onClear}
            onOptions={updateOptions}
            onRetry={(item: ConversionItem) => void retry(item)}
          />
        )}

        <Toaster
          theme={theme}
          position="bottom-right"
          offset={toastOffset}
          mobileOffset={toastOffset}
        />
      </div>
    </TooltipProvider>
  );
}
