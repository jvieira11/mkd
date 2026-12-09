import { useMemo, useState } from "react";
import { Check, ChevronsUpDown, Copy, Download, Loader2, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import type { ConversionItem } from "@/hooks/use-conversions";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { downloadOne } from "@/lib/download";
import { nf, textStats } from "@/lib/preview";
import { MarkdownEditor } from "./MarkdownEditor";
import { MarkdownView } from "./MarkdownView";

interface ResultPaneProps {
  item: ConversionItem | undefined;
  fileCount: number;
  onRetry: (item: ConversionItem) => void;
  onRemove: (id: string) => void;
  /** Abre as opções em gaveta (quando não há coluna de opções). */
  onOpenOptions: () => void;
  /** Abre a lista de arquivos em gaveta (telas sem a coluna de arquivos). */
  onOpenFiles: () => void;
}

/** Área central: barra de ferramentas, avisos, editor ou leitura e barra de status. */
export function ResultPane({
  item,
  fileCount,
  onRetry,
  onRemove,
  onOpenOptions,
  onOpenFiles,
}: ResultPaneProps) {
  const [tab, setTab] = useState("markdown");
  const result = item?.status === "done" ? item.result : undefined;
  const stats = useMemo(() => (result ? textStats(result.markdown) : null), [result]);

  return (
    <Tabs value={tab} onValueChange={setTab} className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 border-b lg:hidden">
        <div className="flex items-center gap-1 px-2 py-1.5">
          <button
            type="button"
            onClick={onOpenFiles}
            className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-md px-2 text-left hover:bg-accent"
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">
                {item?.file.name ?? "Nenhum arquivo selecionado"}
              </span>
              <span className="tabular block truncate text-xs text-muted-foreground">
                {item?.converter?.label} · {fileCount} {fileCount === 1 ? "arquivo" : "arquivos"} ·
                trocar
              </span>
            </span>
            <ChevronsUpDown aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
          </button>
          <Button variant="ghost" size="icon" aria-label="Abrir opções" onClick={onOpenOptions}>
            <SlidersHorizontal />
          </Button>
        </div>
        <div className="px-3 pb-2">
          <TabsList aria-label="Modo de visualização" className="w-full">
            <TabsTrigger value="markdown" className="flex-1">
              Markdown
            </TabsTrigger>
            <TabsTrigger value="leitura" className="flex-1">
              Visualizar
            </TabsTrigger>
          </TabsList>
        </div>
        {stats && (
          <p className="tabular border-t px-4 py-1.5 text-xs text-muted-foreground">
            {nf.format(stats.lines)} linhas · {nf.format(stats.words)} palavras
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-4 px-4 py-3 max-lg:hidden">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-medium" title={item?.file.name}>
            {item?.file.name ?? "Nenhum arquivo selecionado"}
          </h2>
          {item && (
            <p className="tabular truncate text-xs text-muted-foreground">
              {item.converter?.label}
              {item.status === "done" &&
                item.durationMs !== undefined &&
                ` · convertido em ${(item.durationMs / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} s`}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {item && result && <ResultActions item={item} markdown={result.markdown} />}
        </div>
      </div>

      <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b px-4 max-lg:hidden">
        <TabsList aria-label="Modo de visualização">
          <TabsTrigger value="markdown">Markdown</TabsTrigger>
          <TabsTrigger value="leitura">Visualizar</TabsTrigger>
        </TabsList>
        <Button variant="ghost" size="sm" onClick={onOpenOptions} className="xl:hidden">
          <SlidersHorizontal /> Opções
        </Button>
      </div>

      {result && result.warnings.length > 0 && (
        <details className="group shrink-0 border-b bg-inset px-4 py-2 text-sm">
          <summary className="flex min-h-6 cursor-pointer select-none items-center gap-1 font-medium marker:content-none max-lg:min-h-11">
            <span className="text-brand-text">
              {result.warnings.length === 1 ? "1 aviso" : `${result.warnings.length} avisos`}
            </span>{" "}
            <span className="font-normal text-muted-foreground">da conversão</span>
          </summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            {result.warnings.slice(0, 20).map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </details>
      )}

      {item && result ? (
        tab === "markdown" ? (
          <MarkdownEditor key={item.id} markdown={result.markdown} />
        ) : (
          <MarkdownView key={item.id} fileName={item.file.name} result={result} />
        )
      ) : item?.status === "error" || item?.status === "unsupported" ? (
        <FailedState item={item} onRetry={onRetry} onRemove={onRemove} />
      ) : (
        <WorkingState item={item} />
      )}

      {item && result && (
        <div className="flex shrink-0 gap-2 border-t bg-card p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
          <ResultActions item={item} markdown={result.markdown} stretch />
        </div>
      )}

      <div className="tabular flex h-8 shrink-0 items-center justify-between gap-4 border-t bg-card px-4 text-xs text-muted-foreground max-lg:hidden">
        <span className="truncate">
          {fileCount} {fileCount === 1 ? "arquivo" : "arquivos"}
          {stats &&
            ` · ${nf.format(stats.lines)} linhas · ${nf.format(stats.words)} palavras · ${nf.format(stats.chars)} caracteres`}
        </span>
        <span className="shrink-0">Markdown · UTF-8</span>
      </div>
    </Tabs>
  );
}

/** Copiar (secundária) e baixar (primária). */
export function ResultActions({
  item,
  markdown,
  stretch = false,
}: {
  item: ConversionItem;
  markdown: string;
  /** Botões largos para a barra da base no celular. */
  stretch?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const hasAssets = (item.result?.assets.length ?? 0) > 0;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
      toast.success("Markdown copiado");
    } catch {
      toast.error("Não foi possível copiar", {
        description: "Selecione o texto no editor e copie manualmente.",
      });
    }
  };
  const download = async () => {
    if (!item.result) return;
    await downloadOne({ fileName: item.file.name, result: item.result });
    toast.success(hasAssets ? "Download do .zip iniciado" : "Download iniciado", {
      description: item.file.name,
    });
  };

  return (
    <>
      <Button variant="secondary" onClick={copy} className={stretch ? "flex-1" : ""}>
        {copied ? <Check /> : <Copy />}
        {copied ? "Copiado" : "Copiar"}
      </Button>
      <Button onClick={() => void download()} className={stretch ? "flex-[1.4]" : ""}>
        <Download />
        {hasAssets ? "Baixar .zip" : "Baixar .md"}
      </Button>
    </>
  );
}

function WorkingState({ item }: { item: ConversionItem | undefined }) {
  const p = item?.progress;
  const percent = p && p.total > 0 ? (p.done / p.total) * 100 : null;
  return (
    <div
      role="status"
      className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 bg-inset p-8 text-center"
    >
      <Loader2 aria-hidden className="h-5 w-5 animate-spin text-brand-text" />
      <p className="text-sm">
        {item?.status === "pending"
          ? "Na fila para converter"
          : p
            ? (p.detail ?? `Lendo ${p.unit} ${p.done} de ${p.total}`)
            : "Convertendo"}
      </p>
      {percent !== null && <Progress value={percent} className="w-64 max-w-full" />}
    </div>
  );
}

function FailedState({
  item,
  onRetry,
  onRemove,
}: {
  item: ConversionItem;
  onRetry: (item: ConversionItem) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div
      role="alert"
      className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 bg-inset p-8 text-center"
    >
      <h3 className="font-serif text-xl font-medium">Não foi possível converter este arquivo</h3>
      <p className="max-w-[56ch] text-sm text-muted-foreground">{item.error}</p>
      <div className="flex flex-wrap justify-center gap-2">
        {item.status === "error" && <Button onClick={() => onRetry(item)}>Tentar novamente</Button>}
        <Button variant="secondary" onClick={() => onRemove(item.id)}>
          Remover da lista
        </Button>
      </div>
    </div>
  );
}
