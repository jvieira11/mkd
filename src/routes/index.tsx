import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ClipboardPaste,
  FileDown,
  Loader2,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { registry } from "@/converters";
import { useConversions } from "@/hooks/use-conversions";
import { DropZone } from "@/components/converter/DropZone";
import { FileList } from "@/components/converter/FileList";
import { OptionsPanel } from "@/components/converter/OptionsPanel";
import { MarkdownPreview } from "@/components/converter/MarkdownPreview";
import { Toaster } from "@/components/ui/sonner";
import { AppHeader } from "@/components/app/AppHeader";
import { Landing } from "@/components/home/Landing";
import { useGlobalFileInput, type FileSource } from "@/hooks/use-global-file-input";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Hint } from "@/components/converter/Hint";
import { useTheme } from "@/hooks/use-theme";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { ConversionProgress } from "@/converters/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { downloadAll } from "@/lib/download";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "mkd — Arquivos para Markdown" },
      {
        name: "description",
        content:
          "Converta PDF (inclusive escaneado), imagens, Word, Google Docs, Excel, JSON e TXT para Markdown direto no navegador.",
      },
      { property: "og:title", content: "mkd — Arquivos para Markdown" },
      {
        property: "og:description",
        content:
          "Converta PDF (inclusive escaneado), imagens, Word, Google Docs, Excel, JSON e TXT para Markdown direto no navegador.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { theme, toggle: onToggleTheme } = useTheme();
  const { items, addFiles, updateOptions, remove, clear, restore, retry } = useConversions();
  const [selectedId, setSelectedId] = useState<string>();
  const selected = items.find((i) => i.id === selectedId);
  const done = useMemo(() => items.filter((i) => i.status === "done" && i.result), [items]);

  // Mantém sempre algum arquivo selecionado.
  useEffect(() => {
    if (!selected && items[0]) setSelectedId(items[0].id);
  }, [items, selected]);

  const [uploadError, setUploadError] = useState<string | null>(null);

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
        setUploadError(
          `${what}. Use PDF, imagens, Word, OpenDocument, Excel, JSON, texto ou HTML.`,
        );
      } else {
        toast.error(what, {
          description: "Aceitos: PDF, imagens, Word, OpenDocument, Excel, JSON, texto e HTML.",
        });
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

  const onClear = () => {
    const snapshot = clear();
    if (!snapshot.length) return;
    toast(
      snapshot.length === 1
        ? "Arquivo removido da lista"
        : `${snapshot.length} arquivos removidos da lista`,
      {
        action: { label: "Desfazer", onClick: () => restore(snapshot) },
        duration: 6000,
      },
    );
  };
  const { dragging } = useGlobalFileInput(onFiles);
  const finished = items.filter((i) => i.status !== "pending" && i.status !== "converting").length;

  const formats = registry
    .list()
    .map((c) => ({ id: c.id, label: c.label, extensions: [...c.extensions] }));

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex min-h-screen flex-col">
        <AppHeader theme={theme} onToggleTheme={onToggleTheme} wide={items.length > 0} />

        <p className="sr-only" aria-live="polite">
          {items.length ? `${finished} de ${items.length} arquivos processados.` : ""}
        </p>

        {dragging && items.length > 0 && (
          <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-6 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-brand bg-brand-soft px-12 py-10 text-center">
              <Upload className="h-8 w-8 text-brand" />
              <p className="text-lg font-semibold">Solte para converter</p>
              <p className="text-sm text-muted-foreground">
                Os arquivos não saem do seu computador.
              </p>
            </div>
          </div>
        )}

        {items.length === 0 ? (
          <Landing
            accept={registry.acceptAttribute()}
            formats={formats}
            dragging={dragging}
            error={uploadError}
            onFiles={onFiles}
          />
        ) : (
          <main className="mx-auto w-full max-w-[1680px] flex-1 px-4 py-6 sm:px-6">
            <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
              <div className="lg:col-start-1 lg:row-start-1">
                <Card>
                  <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle>Arquivos ({items.length})</CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onClear}
                      className="h-8 text-muted-foreground"
                    >
                      <Trash2 /> Limpar
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <FileList
                      items={items}
                      selectedId={selected?.id}
                      onSelect={setSelectedId}
                      onRemove={remove}
                    />
                    <DropZone
                      variant="compact"
                      accept={registry.acceptAttribute()}
                      onFiles={onFiles}
                    />
                    {done.length > 1 && (
                      <Button
                        className="w-full"
                        variant="secondary"
                        onClick={() =>
                          void downloadAll(
                            done.map((i) => ({ fileName: i.file.name, result: i.result! })),
                          )
                        }
                      >
                        <FileDown /> Baixar todos ({done.length}) em .zip
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </div>
              <section className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
                <Card className="flex min-h-[60vh] flex-col">
                  <CardHeader className="pb-3">
                    <CardTitle className="truncate">
                      {selected?.file.name ?? "Nenhum arquivo selecionado"}
                    </CardTitle>
                    {selected?.durationMs !== undefined && selected.status === "done" && (
                      <CardDescription>
                        Convertido em{" "}
                        {(selected.durationMs / 1000).toLocaleString("pt-BR", {
                          maximumFractionDigits: 2,
                        })}{" "}
                        s
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="flex min-h-0 flex-1 flex-col">
                    {selected?.status === "done" && selected.result ? (
                      <MarkdownPreview
                        key={selected.id}
                        fileName={selected.file.name}
                        result={selected.result}
                      />
                    ) : selected?.status === "error" || selected?.status === "unsupported" ? (
                      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                        <p className="font-medium text-destructive">
                          Não foi possível converter este arquivo.
                        </p>
                        <p className="max-w-md text-sm text-muted-foreground">{selected.error}</p>
                        {selected.status === "error" && (
                          <Button variant="outline" size="sm" onClick={() => void retry(selected)}>
                            <RotateCcw /> Tentar novamente
                          </Button>
                        )}
                      </div>
                    ) : (
                      <ConvertingState progress={selected?.progress} />
                    )}
                  </CardContent>
                </Card>
              </section>
              {selected?.converter && (
                <Card className="lg:col-start-1">
                  <CardHeader className="pb-3">
                    <CardTitle>Opções · {selected.converter.label}</CardTitle>
                    <CardDescription>Alterar uma opção converte o arquivo de novo.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <OptionsPanel
                      key={selected.id}
                      converter={selected.converter}
                      values={selected.options}
                      disabled={selected.status === "converting"}
                      onChange={(values) => updateOptions(selected, values)}
                    />
                  </CardContent>
                </Card>
              )}
            </div>
          </main>
        )}

        <Toaster
          theme={theme}
          position="bottom-center"
          toastOptions={{
            classNames: {
              actionButton: "bg-primary! text-primary-foreground! font-medium!",
              description: "text-muted-foreground!",
            },
          }}
          offset={16}
          mobileOffset={16}
          style={
            {
              "--normal-bg": "var(--card)",
              "--normal-text": "var(--card-foreground)",
              "--normal-border": "var(--border)",
              "--error-bg": "var(--card)",
              "--error-text": "var(--destructive)",
              "--error-border": "var(--border)",
              "--success-bg": "var(--card)",
              "--success-text": "var(--success)",
              "--success-border": "var(--border)",
            } as CSSProperties
          }
        />
      </div>
    </TooltipProvider>
  );
}

function ConvertingState({ progress }: { progress: ConversionProgress | undefined }) {
  const percent = progress && progress.total > 0 ? (progress.done / progress.total) * 100 : null;
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted-foreground">
      <div className="flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        {progress
          ? (progress.detail ?? `Lendo ${progress.unit} ${progress.done} de ${progress.total}…`)
          : "Convertendo…"}
      </div>
      {percent !== null && <Progress value={percent} className="h-1.5 w-64 max-w-full" />}
    </div>
  );
}

const FACTS = [
  { term: "Privado", text: "Converte no seu navegador. Nenhum arquivo é enviado." },
  { term: "Em lote", text: "Vários arquivos de uma vez, e tudo num .zip." },
  { term: "Escaneados", text: "PDFs escaneados e fotos de documentos, por OCR." },
];

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
      {children}
    </kbd>
  );
}
