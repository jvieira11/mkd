import { useEffect, useState } from "react";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ConversionResult } from "@/converters/types";
import { assetDirFor } from "@/converters/convert";
import { READING_LIMIT, nf, truncate } from "@/lib/preview";

/** Cria URLs temporárias para que as imagens extraídas apareçam na leitura. */
function useAssetUrls(fileName: string, result: ConversionResult): Map<string, string> {
  const [urls, setUrls] = useState<Map<string, string>>(() => new Map());

  // Criadas e revogadas no mesmo efeito: seguro mesmo quando o React remonta o componente.
  useEffect(() => {
    const dir = assetDirFor(fileName);
    const created = new Map(
      result.assets.map((a) => [
        `${dir}/${a.name}`,
        URL.createObjectURL(new Blob([a.data as Uint8Array<ArrayBuffer>], { type: a.mimeType })),
      ]),
    );
    setUrls(created);
    return () => created.forEach((u) => URL.revokeObjectURL(u));
  }, [fileName, result]);

  return urls;
}

/** Markdown renderizado em tipografia de leitura (serifada, coluna de ~70 caracteres). */
export function MarkdownView({ fileName, result }: { fileName: string; result: ConversionResult }) {
  const assetUrls = useAssetUrls(fileName, result);
  const cut = result.markdown.length > READING_LIMIT;

  return (
    <div
      data-reading
      role="region"
      tabIndex={0}
      aria-label="Markdown renderizado"
      className="min-h-0 flex-1 overflow-auto bg-card px-4 py-6 sm:px-8 sm:py-8"
    >
      <div className="mx-auto max-w-[70ch]">
        {cut && (
          <p className="mb-6 rounded-md border bg-inset px-3 py-2 font-sans text-xs text-muted-foreground">
            Documento grande: a leitura mostra os primeiros {nf.format(READING_LIMIT)} caracteres.
            Copiar e baixar incluem o documento inteiro.
          </p>
        )}
        <article className="md-reading">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            urlTransform={(url) => assetUrls.get(url) ?? defaultUrlTransform(url)}
            components={{
              table: ({ node: _node, ...props }) => (
                <div className="overflow-x-auto">
                  <table {...props} />
                </div>
              ),
            }}
          >
            {truncate(result.markdown, READING_LIMIT)}
          </ReactMarkdown>
        </article>
      </div>
    </div>
  );
}
