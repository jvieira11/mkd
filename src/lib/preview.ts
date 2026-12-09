/**
 * Limites da prévia: documentos enormes travariam o navegador. Copiar e baixar sempre usam
 * o texto inteiro.
 */
export const EDITOR_LIMIT = 500_000;
export const READING_LIMIT = 150_000;

export function truncate(markdown: string, limit: number): string {
  if (markdown.length <= limit) return markdown;
  const cut = markdown.lastIndexOf("\n", limit);
  return markdown.slice(0, cut > 0 ? cut : limit);
}

export interface TextStats {
  lines: number;
  words: number;
  chars: number;
}

export function textStats(markdown: string): TextStats {
  const trimmed = markdown.replace(/\n$/, "");
  return {
    lines: trimmed ? trimmed.split("\n").length : 0,
    words: markdown.split(/\s+/).filter(Boolean).length,
    chars: markdown.length,
  };
}

export const nf = new Intl.NumberFormat("pt-BR");
