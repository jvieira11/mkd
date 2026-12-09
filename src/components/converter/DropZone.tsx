import { useCallback, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";

interface DropZoneProps {
  accept: string;
  onFiles: (files: File[]) => void;
  compact?: boolean;
}

export function DropZone({ accept, onFiles, compact }: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handle = useCallback(
    (list: FileList | null) => {
      if (list && list.length) onFiles(Array.from(list));
    },
    [onFiles],
  );

  return (
    <div
      data-dropzone
      role="button"
      tabIndex={0}
      aria-label="Selecionar arquivos para converter"
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handle(e.dataTransfer.files);
      }}
      className={cn(
        "flex cursor-pointer items-center rounded-lg border-2 border-dashed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        compact
          ? "flex-row gap-3 px-4 py-3 text-left"
          : // No toque vira um botão de ação; com mouse, a área tracejada para arrastar.
            "flex-col justify-center gap-3 px-6 py-12 text-center pointer-coarse:flex-row pointer-coarse:gap-4 pointer-coarse:border-solid pointer-coarse:border-transparent pointer-coarse:bg-primary pointer-coarse:px-5 pointer-coarse:py-5 pointer-coarse:text-left pointer-coarse:text-primary-foreground",
        dragging
          ? "border-brand bg-brand-soft"
          : "border-border hover:border-brand/60 hover:bg-brand-soft pointer-coarse:hover:bg-primary",
      )}
    >
      <div
        className={cn(
          "shrink-0 rounded-full bg-brand-soft text-brand",
          compact
            ? "p-2"
            : "p-3 pointer-coarse:bg-primary-foreground/15 pointer-coarse:text-primary-foreground",
        )}
      >
        <Upload className={compact ? "h-4 w-4" : "h-5 w-5"} />
      </div>
      <div className="min-w-0">
        <p className="font-medium">
          {compact ? (
            "Adicionar arquivos"
          ) : (
            <>
              <span className="pointer-coarse:hidden">
                Arraste arquivos aqui ou clique para escolher
              </span>
              <span className="hidden pointer-coarse:inline">Escolher arquivos</span>
            </>
          )}
        </p>
        {!compact && (
          <p className="mt-1 text-sm text-muted-foreground pointer-coarse:mt-0.5 pointer-coarse:text-primary-foreground/80">
            <span className="pointer-coarse:hidden">Vários arquivos de uma vez · </span>
            PDF, imagens, DOCX, ODT, XLSX, JSON, TXT e HTML
          </p>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={accept}
        className="hidden"
        onChange={(e) => {
          handle(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
