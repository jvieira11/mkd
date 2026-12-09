import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { ConverterOptionValues } from "@/converters/types";
import type { ConversionItem } from "@/hooks/use-conversions";
import { useMediaQuery } from "@/hooks/use-media-query";
import { OptionsPanel } from "@/components/converter/OptionsPanel";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { downloadAll } from "@/lib/download";
import { FilePanel } from "./FilePanel";
import { ResultPane } from "./ResultPane";

interface WorkspaceProps {
  items: ConversionItem[];
  currentId: string | undefined;
  accept: string;
  dragging: boolean;
  onOpen: (id: string) => void;
  onFiles: (files: File[]) => void;
  onRemove: (id: string) => void;
  onRemoveMany: (ids: string[]) => void;
  onClear: () => void;
  onOptions: (item: ConversionItem, values: ConverterOptionValues) => void;
  onRetry: (item: ConversionItem) => void;
}

/**
 * Ambiente de trabalho: arquivos | resultado | opções. Cada coluna rola sozinha; abaixo de
 * 1280 px as opções passam a uma gaveta.
 */
export function Workspace(props: WorkspaceProps) {
  const { items, currentId } = props;
  const current = items.find((i) => i.id === currentId) ?? items[0];
  const [checkedRaw, setChecked] = useState<ReadonlySet<string>>(new Set());
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [filesOpen, setFilesOpen] = useState(false);
  const narrow = useMediaQuery("(max-width: 767px)");

  // Seleção só vale para arquivos que ainda estão na lista.
  const checked = useMemo(
    () => new Set([...checkedRaw].filter((id) => items.some((i) => i.id === id))),
    [checkedRaw, items],
  );

  const toggle = (id: string) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const toggleAll = () =>
    setChecked(checked.size === items.length ? new Set() : new Set(items.map((i) => i.id)));

  const zip = async (list: ConversionItem[], label: string) => {
    const ready = list.filter((i) => i.status === "done" && i.result);
    if (!ready.length) {
      toast.error("Nenhum arquivo pronto para baixar", {
        description: "Aguarde a conversão terminar ou escolha outros arquivos.",
      });
      return;
    }
    await downloadAll(ready.map((i) => ({ fileName: i.file.name, result: i.result! })));
    const skipped = list.length - ready.length;
    toast.success(
      `${label}: ${ready.length} ${ready.length === 1 ? "arquivo" : "arquivos"} em .zip`,
      {
        ...(skipped
          ? {
              description: `${skipped} ainda não ${skipped === 1 ? "estava pronto" : "estavam prontos"}.`,
            }
          : {}),
      },
    );
  };

  const options = current?.converter && (
    <OptionsPanel
      key={current.id}
      converter={current.converter}
      values={current.options}
      disabled={current.status === "converting"}
      onChange={(values) => props.onOptions(current, values)}
    />
  );

  return (
    <main className="mx-auto flex h-[calc(100dvh_-_3.5rem_-_1px)] w-full max-w-[1680px] flex-none flex-col overflow-hidden lg:grid lg:grid-cols-[288px_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:border-x xl:grid-cols-[288px_minmax(0,1fr)_312px]">
      <aside className="hidden min-h-0 flex-col bg-background lg:flex lg:border-r">
        <FilePanel
          items={items}
          currentId={current?.id}
          checked={checked}
          accept={props.accept}
          dragging={props.dragging}
          onOpen={props.onOpen}
          onToggle={toggle}
          onToggleAll={toggleAll}
          onRemove={props.onRemove}
          onRemoveChecked={() => {
            props.onRemoveMany([...checked]);
            setChecked(new Set());
          }}
          onDownloadChecked={() =>
            void zip(
              items.filter((i) => checked.has(i.id)),
              "Selecionados",
            )
          }
          onDownloadAll={() => void zip(items, "Todos")}
          onClear={props.onClear}
          onFiles={props.onFiles}
        />
      </aside>

      <section
        id="conteudo"
        tabIndex={-1}
        aria-label="Resultado da conversão"
        className="flex min-h-0 min-w-0 flex-1 flex-col bg-card outline-none"
      >
        <ResultPane
          item={current}
          fileCount={items.length}
          onRetry={props.onRetry}
          onRemove={props.onRemove}
          onOpenOptions={() => setOptionsOpen(true)}
          onOpenFiles={() => setFilesOpen(true)}
        />
      </section>

      <aside className="hidden min-h-0 flex-col border-l bg-background xl:flex">
        <h2 className="flex h-12 shrink-0 items-center px-4 text-sm font-medium">
          Opções{current?.converter ? ` · ${current.converter.label}` : ""}
        </h2>
        <p className="shrink-0 px-4 pb-3 text-xs text-muted-foreground">
          Alterar uma opção converte o arquivo de novo.
        </p>
        <div className="min-h-0 flex-1 overflow-y-auto border-t px-4 py-5">{options}</div>
      </aside>

      <Sheet open={filesOpen} onOpenChange={setFilesOpen}>
        <SheetContent
          side={narrow ? "bottom" : "left"}
          className={narrow ? "h-[88dvh]" : "w-[360px] max-w-[92vw] border-r"}
        >
          <div className="flex shrink-0 items-center justify-between border-b py-2 pl-4 pr-14">
            <div>
              <SheetTitle>Arquivos ({items.length})</SheetTitle>
              <SheetDescription className="sr-only">
                Escolha o arquivo a exibir, selecione vários ou adicione outros.
              </SheetDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={props.onClear}>
              Limpar
            </Button>
          </div>
          <FilePanel
            hideHeader
            items={items}
            currentId={current?.id}
            checked={checked}
            accept={props.accept}
            dragging={props.dragging}
            onOpen={(id) => {
              props.onOpen(id);
              setFilesOpen(false);
            }}
            onToggle={toggle}
            onToggleAll={toggleAll}
            onRemove={props.onRemove}
            onRemoveChecked={() => {
              props.onRemoveMany([...checked]);
              setChecked(new Set());
            }}
            onDownloadChecked={() =>
              void zip(
                items.filter((i) => checked.has(i.id)),
                "Selecionados",
              )
            }
            onDownloadAll={() => void zip(items, "Todos")}
            onClear={props.onClear}
            onFiles={props.onFiles}
          />
        </SheetContent>
      </Sheet>

      <Sheet open={optionsOpen} onOpenChange={setOptionsOpen}>
        <SheetContent
          side={narrow ? "bottom" : "right"}
          className={narrow ? "" : "w-[360px] max-w-[92vw] border-l"}
        >
          <div className="shrink-0 border-b px-4 py-3 pr-14">
            <SheetTitle>
              Opções{current?.converter ? ` · ${current.converter.label}` : ""}
            </SheetTitle>
            <SheetDescription className="mt-0.5 text-xs">
              Alterar uma opção converte o arquivo de novo.
            </SheetDescription>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5">{options}</div>
        </SheetContent>
      </Sheet>
    </main>
  );
}
