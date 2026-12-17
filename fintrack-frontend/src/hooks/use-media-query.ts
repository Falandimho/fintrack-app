import { useSyncExternalStore } from "react";

/** A media query casa agora? Acompanha mudanças (girar o celular, redimensionar). */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (avisar) => {
      const lista = window.matchMedia(query);
      lista.addEventListener("change", avisar);
      return () => lista.removeEventListener("change", avisar);
    },
    () => window.matchMedia(query).matches,
  );
}
