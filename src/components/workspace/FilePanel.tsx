import { useRef } from "react";
import { AlertCircle, Check, Circle, Loader2, X } from "lucide-react";
import type { ConversionItem } from "@/hooks/use-conversions";
import { DropZone } from "@/components/converter/DropZone";
import { Hint } from "@/components/converter/Hint";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";

interface FilePanelProps {
  items: ConversionItem[];
  currentId: string | undefined;
  checked: ReadonlySet<string>;
  accept: string;
  dragging: boolean;
  onOpen: (id: string) => void;
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  onRemove: (id: string) => void;
  onRemoveChecked: () => void;
  onDownloadChecked: () => void;
  onDownloadAll: () => void;
  onClear: () => void;
  onFiles: (files: File[]) => void;
  /** Na gaveta, título e "Limpar" ficam no cabeçalho da própria gaveta. */
  hideHeader?: boolean;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Lista de arquivos: arquivo atual, estado de cada um, seleção múltipla e ações em lote. */
export function FilePanel(props: FilePanelProps) {
  const { items, currentId, checked, accept, dragging } = props;
  const list = useRef<HTMLUListElement>(null);
  const ready = items.filter((i) => i.status === "done" && i.result).length;
  const allChecked = items.length > 0 && checked.size === items.length;

  // Setas ↑ ↓ (e Home/End) movem o foco entre os arquivos.
  const onKeyDown = (e: React.KeyboardEvent) => {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(e.key)) return;
    const rows = Array.from(list.current?.querySelectorAll<HTMLElement>("[data-row]") ?? []);
    const at = rows.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    e.preventDefault();
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? rows.length - 1
          : Math.max(0, Math.min(rows.length - 1, at + (e.key === "ArrowDown" ? 1 : -1)));
    rows[next]?.focus();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        className={cn(
          "h-12 shrink-0 items-center justify-between px-4",
          props.hideHeader ? "hidden" : "flex",
        )}
      >
        <h2 className="flex items-baseline gap-2 text-sm font-medium">
          Arquivos
          <span className="tabular text-xs font-normal text-muted-foreground">
            {ready < items.length ? `${ready} de ${items.length} prontos` : items.length}
          </span>
        </h2>
        <Button variant="ghost" size="sm" onClick={props.onClear} className="-mr-2">
          Limpar
        </Button>
      </div>

      <div className="flex h-9 shrink-0 items-center gap-1 border-y px-2 max-lg:h-11">
        <label className="flex h-9 flex-1 cursor-pointer items-center gap-3 px-2 text-xs text-muted-foreground max-lg:h-11">
          <Checkbox
            checked={allChecked ? true : checked.size > 0 ? "indeterminate" : false}
            onCheckedChange={props.onToggleAll}
            aria-label="Selecionar todos os arquivos"
          />
          <span className="tabular">
            {checked.size > 0
              ? plural(checked.size, "selecionado", "selecionados")
              : "Selecionar tudo"}
          </span>
        </label>
      </div>

      <ul
        ref={list}
        onKeyDown={onKeyDown}
        aria-label="Arquivos adicionados"
        className="min-h-0 flex-1 overflow-y-auto py-1"
      >
        {items.map((item) => (
          <Row
            key={item.id}
            item={item}
            current={item.id === currentId}
            checked={checked.has(item.id)}
            onOpen={() => props.onOpen(item.id)}
            onToggle={() => props.onToggle(item.id)}
            onRemove={() => props.onRemove(item.id)}
          />
        ))}
      </ul>

      <div className="shrink-0 space-y-2 border-t p-3">
        {checked.size > 0 ? (
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={props.onDownloadChecked}>
              Baixar {checked.size} em .zip
            </Button>
            <Button variant="ghost" onClick={props.onRemoveChecked}>
              Remover
            </Button>
          </div>
        ) : (
          ready > 1 && (
            <Button variant="secondary" className="w-full" onClick={props.onDownloadAll}>
              Baixar todos em .zip
            </Button>
          )
        )}
        <DropZone variant="compact" accept={accept} onFiles={props.onFiles} dragging={dragging} />
      </div>
    </div>
  );
}

function Row({
  item,
  current,
  checked,
  onOpen,
  onToggle,
  onRemove,
}: {
  item: ConversionItem;
  current: boolean;
  checked: boolean;
  onOpen: () => void;
  onToggle: () => void;
  onRemove: () => void;
}) {
  const busy = item.status === "converting" || item.status === "pending";
  const failed = item.status === "error" || item.status === "unsupported";
  const warnings = item.result?.warnings.length ?? 0;
  const meta = [
    item.converter?.label,
    formatBytes(item.file.size),
    item.status === "pending" && "Na fila",
    item.status === "converting" &&
      (item.progress?.detail ??
        (item.progress
          ? `${item.progress.unit} ${item.progress.done} de ${item.progress.total}`
          : "Convertendo")),
    item.status === "done" && (warnings ? plural(warnings, "aviso", "avisos") : "Pronto"),
    failed && "Erro",
  ].filter(Boolean);

  return (
    <li
      className={cn("group flex items-center px-2", current ? "bg-brand-soft" : "hover:bg-accent")}
    >
      <label className="grid h-11 w-9 shrink-0 cursor-pointer place-content-center">
        <Checkbox
          checked={checked}
          onCheckedChange={onToggle}
          aria-label={`Selecionar ${item.file.name}`}
        />
      </label>
      <button
        type="button"
        data-row
        onClick={onOpen}
        aria-current={current ? "true" : undefined}
        className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 py-2 pr-1 text-left"
      >
        <StatusIcon status={item.status} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium" title={item.file.name}>
            {item.file.name}
          </span>
          <span
            className={cn(
              "tabular block truncate text-xs",
              failed ? "text-destructive" : "text-muted-foreground",
            )}
            title={failed ? item.error : undefined}
          >
            {meta.join(" · ")}
          </span>
          {item.status === "converting" && item.progress && item.progress.total > 0 && (
            <Progress
              value={(item.progress.done / item.progress.total) * 100}
              className="mt-1.5"
              aria-label={`Progresso de ${item.file.name}`}
            />
          )}
        </span>
      </button>
      <Hint label="Remover da lista">
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "h-8 w-8 text-faint hover:text-foreground max-lg:h-11 max-lg:w-11",
            !current && "lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100",
          )}
          aria-label={`Remover ${item.file.name}`}
          onClick={onRemove}
        >
          <X />
        </Button>
      </Hint>
      {busy && <span className="sr-only">Em andamento</span>}
    </li>
  );
}

function StatusIcon({ status }: { status: ConversionItem["status"] }) {
  const cls = "h-4 w-4 shrink-0";
  switch (status) {
    case "converting":
      return <Loader2 aria-hidden className={cn(cls, "animate-spin text-brand-text")} />;
    case "done":
      return <Check aria-hidden className={cn(cls, "text-success")} strokeWidth={2.25} />;
    case "error":
    case "unsupported":
      return <AlertCircle aria-hidden className={cn(cls, "text-destructive")} />;
    default:
      return <Circle aria-hidden className={cn(cls, "text-faint")} />;
  }
}
