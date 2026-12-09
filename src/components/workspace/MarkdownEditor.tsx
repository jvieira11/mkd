import { useMemo } from "react";
import { EDITOR_LIMIT, nf, truncate } from "@/lib/preview";

/** Destaque mínimo por linha: marcadores em vinho, o resto quieto. Só apresentação. */
function Line({ text }: { text: string }) {
  const heading = /^(#{1,6}\s)(.*)$/.exec(text);
  if (heading) {
    return (
      <>
        <span className="text-brand-text">{heading[1]}</span>
        <span className="font-semibold">{heading[2]}</span>
      </>
    );
  }
  const item = /^(\s*(?:[-*+]|\d+[.)])\s)(.*)$/.exec(text);
  if (item) {
    return (
      <>
        <span className="text-brand-text">{item[1]}</span>
        {item[2]}
      </>
    );
  }
  if (
    /^\s*(```|~~~)/.test(text) ||
    text.startsWith("<!--") ||
    /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(text)
  ) {
    return <span className="text-faint">{text}</span>;
  }
  if (/^\s*>/.test(text)) return <span className="text-muted-foreground">{text}</span>;
  return <>{text}</>;
}

/**
 * Visualização do Markdown como um editor de código (somente leitura): fonte mono, números
 * de linha que não entram na cópia e quebra de linha confortável.
 */
export function MarkdownEditor({ markdown }: { markdown: string }) {
  const { lines, cut } = useMemo(() => {
    const text = truncate(markdown, EDITOR_LIMIT);
    return { lines: text.replace(/\n$/, "").split("\n"), cut: text.length < markdown.length };
  }, [markdown]);
  const digits = String(lines.length).length;

  return (
    <div
      data-editor
      role="region"
      tabIndex={0}
      aria-label="Markdown convertido, somente leitura"
      className="min-h-0 flex-1 overflow-auto bg-inset font-mono text-[13px] leading-[22px] text-foreground"
    >
      {cut && (
        <p className="border-b bg-card px-4 py-2 font-sans text-xs text-muted-foreground">
          Documento grande: o editor mostra os primeiros {nf.format(EDITOR_LIMIT)} caracteres.
          Copiar e baixar incluem o documento inteiro.
        </p>
      )}
      <div className="py-3">
        {lines.map((text, i) => (
          <div
            key={i}
            className="flex [contain-intrinsic-size:auto_22px] [content-visibility:auto]"
          >
            <span
              aria-hidden
              className="tabular shrink-0 select-none pr-4 text-right text-faint"
              style={{ width: `calc(${digits}ch + 2rem)` }}
            >
              {i + 1}
            </span>
            <span className="min-h-[22px] min-w-0 flex-1 whitespace-pre-wrap break-words pr-4">
              <Line text={text} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
