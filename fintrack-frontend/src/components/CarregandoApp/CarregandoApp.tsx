import { LoaderCircle } from "lucide-react";

/* Tela da primeira carga, antes de a rota inicial terminar de baixar. */
export function CarregandoApp() {
  return (
    <div className="grid min-h-svh place-items-center" role="status">
      <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
      <span className="sr-only">Carregando…</span>
    </div>
  );
}
