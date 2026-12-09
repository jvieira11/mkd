import { useRef } from "react";
import { DropZone, type DropZoneHandle } from "@/components/converter/DropZone";
import { Button } from "@/components/ui/button";

export interface FormatInfo {
  id: string;
  label: string;
  extensions: string[];
}

interface LandingProps {
  accept: string;
  formats: FormatInfo[];
  /** Arrastando arquivos sobre a página. */
  dragging: boolean;
  /** Mensagem de erro do último envio (nenhum arquivo aceito). */
  error: string | null;
  onFiles: (files: File[]) => void;
}

const FACTS = [
  { term: "Local", text: "A conversão roda no seu navegador, sem servidor." },
  { term: "Privado", text: "Nenhum arquivo sai do seu computador." },
  { term: "Em lote", text: "Vários arquivos de uma vez; baixe tudo em um .zip." },
];

/** Página inicial: título, envio de arquivos (elemento principal), formatos e diferenciais. */
export function Landing({ accept, formats, dragging, error, onFiles }: LandingProps) {
  const zone = useRef<DropZoneHandle>(null);

  return (
    <main id="conteudo" tabIndex={-1} className="flex flex-1 flex-col justify-center outline-none">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col 2xl:max-w-[1360px] gap-8 px-4 py-8 sm:gap-10 sm:px-6 sm:py-14 lg:gap-12 lg:py-16">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <h1 className="text-balance font-serif text-2xl font-medium tracking-[-0.015em] sm:text-3xl lg:text-4xl">
            Do documento ao Markdown,
            <br />
            <span className="text-brand-text">sem sair do navegador.</span>
          </h1>
          <p className="max-w-[46ch] text-pretty text-base text-muted-foreground lg:pb-1.5">
            Converta PDF, Word, planilhas, imagens e mais em Markdown limpo. Tudo roda no seu
            computador e nenhum arquivo é enviado.
          </p>
        </div>

        <div className="space-y-3">
          <DropZone ref={zone} accept={accept} onFiles={onFiles} dragging={dragging} />
          {error && (
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-lg border border-destructive/50 bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-sm">
                <span className="font-medium text-destructive">Não foi possível adicionar. </span>
                {error}
              </p>
              <Button variant="secondary" size="sm" onClick={() => zone.current?.open()}>
                Escolher outros arquivos
              </Button>
            </div>
          )}
        </div>

        <section aria-labelledby="formatos" className="space-y-3">
          <h2 id="formatos" className="text-sm font-medium">
            Formatos aceitos
          </h2>
          <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-4">
            {formats.map((f) => (
              <li key={f.id} className="bg-card px-3 py-2.5">
                <p className="text-sm font-medium">{f.label}</p>
                <p className="truncate font-mono text-xs text-faint" title={f.extensions.join(" ")}>
                  {f.extensions.slice(0, 3).join(" ")}
                </p>
              </li>
            ))}
          </ul>
          <p className="text-xs text-faint">
            Google Docs: use <em>Arquivo → Fazer download → .docx</em> ou <em>.odt</em>. PDFs
            escaneados e fotos de documentos são lidos por reconhecimento de texto (OCR).
          </p>
        </section>

        <dl className="grid gap-5 border-t pt-8 sm:grid-cols-3 sm:gap-8">
          {FACTS.map(({ term, text }) => (
            <div key={term}>
              <dt className="text-sm font-medium">{term}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </main>
  );
}
