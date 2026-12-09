import { useEffect, useState } from "react";

/** Tecla de atalho do sistema: ⌘ no Mac e no iOS, Ctrl no resto (decidida só no navegador). */
export function useModKey(): string {
  const [mod, setMod] = useState("Ctrl");
  useEffect(() => {
    if (/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)) setMod("⌘");
  }, []);
  return mod;
}
