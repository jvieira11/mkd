/** Tamanho de arquivo em português (vírgula decimal): 19,4 KB. */
export function formatBytes(bytes: number): string {
  const nf = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${nf(bytes / 1024)} KB`;
  return `${nf(bytes / 1024 / 1024)} MB`;
}
