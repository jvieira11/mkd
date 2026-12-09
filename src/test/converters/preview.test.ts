import { describe, expect, it } from "vitest";
import { EDITOR_LIMIT, textStats, truncate } from "@/lib/preview";
import { formatBytes } from "@/lib/format";

describe("estatísticas e prévia", () => {
  it("conta linhas, palavras e caracteres", () => {
    expect(textStats("# Título\n\nUm parágrafo curto.\n")).toEqual({
      lines: 3,
      words: 5,
      chars: 30,
    });
    expect(textStats("")).toEqual({ lines: 0, words: 0, chars: 0 });
  });

  it("corta a prévia em fim de linha e só quando passa do limite", () => {
    expect(truncate("abc\ndef", 100)).toBe("abc\ndef");
    expect(truncate("abc\ndef\nghi", 5)).toBe("abc");
    expect(EDITOR_LIMIT).toBeGreaterThan(100_000);
  });

  it("formata tamanhos com vírgula decimal", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(19_866)).toBe("19,4 KB");
    expect(formatBytes(2_621_440)).toBe("2,5 MB");
  });
});
