import { cn } from "@/lib/utils";

/**
 * Identidade do mkd: a última perna do "m" desce e vira uma seta (m↓). O nome e a
 * ideia de conversão num único traço; releitura própria do símbolo do Markdown.
 * Formas geométricas preenchidas (gerado a partir de public/brand/*.svg).
 */

const SYMBOL = (
  <g transform="translate(-3 -15)">
    <path d="M36 112A50 50 0 0 1 136 112H106A20 20 0 0 0 66 112z" />
    <path d="M106 112A50 50 0 0 1 206 112H176A20 20 0 0 0 136 112z" />
    <path d="M36 111h30v85h-30z" />
    <path d="M106 111h30v85h-30z" />
    <path d="M176 111h30v67h-30z" />
    <path d="M156 170h70l-35 50z" />
  </g>
);

/** Ícone em bloco: vinho com o símbolo claro. Usado no cabeçalho, favicon e ícone do app. */
export function LogoIcon({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 256 256"
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <rect width="256" height="256" rx="58" className="fill-brand dark:fill-primary" />
      <g
        className="fill-primary-foreground"
        transform="translate(128 128) scale(0.74) translate(-128 -128)"
      >
        {SYMBOL}
      </g>
    </svg>
  );
}

/** Só o símbolo m↓, na cor do texto atual. */
export function LogoSymbol({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 256 256"
      className={cn("shrink-0", className)}
      fill="currentColor"
      aria-hidden
    >
      {SYMBOL}
    </svg>
  );
}

/** Palavra "mkd" desenhada sob medida; usa a cor do texto atual. */
export function LogoWordmark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-4 36 423.95 168"
      className={cn("shrink-0", className)}
      fill="currentColor"
      aria-hidden
    >
      <path fillRule="evenodd" d="M0 133A45 45 0 0 1 90 133H68A23 23 0 0 0 22 133z" />
      <path fillRule="evenodd" d="M68 133A45 45 0 0 1 158 133H136A23 23 0 0 0 90 133z" />
      <path fillRule="evenodd" d="M0 132h22v68h-22z" />
      <path fillRule="evenodd" d="M68 132h22v68h-22z" />
      <path fillRule="evenodd" d="M136 132h22v68h-22z" />
      <path fillRule="evenodd" d="M188 40h22v160h-22z" />
      <path fillRule="evenodd" d="M209 173.58L292.27 88L259.73 88L209 140.14z" />
      <path fillRule="evenodd" d="M209 141.02L264.05 200L295.95 200L209 106.84z" />
      <path
        fillRule="evenodd"
        d="M415.95 144A56 56 0 1 0 303.95 144A56 56 0 1 0 415.95 144zM393.95 144A34 34 0 1 1 325.95 144A34 34 0 1 1 393.95 144z"
      />
      <path fillRule="evenodd" d="M393.95 40h22v160h-22z" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoIcon className="h-8 w-8" />
      <LogoWordmark className="h-[22px] w-auto" />
      <span className="sr-only">mkd</span>
    </span>
  );
}
