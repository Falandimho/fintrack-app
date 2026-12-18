import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";

import { Logo } from "@/components/Logo/Logo.tsx";
import { cn } from "@/lib/utils.ts";
import {
  IlustracaoCategorias,
  IlustracaoGraficos,
  IlustracaoRegistrar,
  IlustracaoSimular,
} from "./Ilustracoes.tsx";

interface Slide {
  etiqueta: string;
  titulo: string;
  texto: string;
  ilustracao: ReactNode;
}

const SLIDES: Slide[] = [
  {
    etiqueta: "Registre",
    titulo: "Suas finanças num só lugar",
    texto:
      "Anote receitas e despesas em segundos e veja seu saldo sempre atualizado.",
    ilustracao: <IlustracaoRegistrar />,
  },
  {
    etiqueta: "Entenda",
    titulo: "Veja para onde vai o seu dinheiro",
    texto:
      "Gráficos por categoria e por período mostram seus hábitos de um jeito simples.",
    ilustracao: <IlustracaoGraficos />,
  },
  {
    etiqueta: "Organize",
    titulo: "Tudo separado do seu jeito",
    texto:
      "Use as categorias prontas ou crie as suas para agrupar cada lançamento.",
    ilustracao: <IlustracaoCategorias />,
  },
  {
    etiqueta: "Planeje",
    titulo: "Simule antes de gastar",
    texto:
      "Descubra quanto sobraria do seu saldo antes de fechar aquela compra.",
    ilustracao: <IlustracaoSimular />,
  },
];

const INTERVALO_MS = 6000;

const consultaMovimento = "(prefers-reduced-motion: reduce)";
function assinarMovimento(aviso: () => void) {
  const mq = window.matchMedia(consultaMovimento);
  mq.addEventListener("change", aviso);
  return () => mq.removeEventListener("change", aviso);
}
const reduzirMovimento = () => window.matchMedia(consultaMovimento).matches;

const botaoControle =
  "inline-flex size-11 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

/** Primeira tela de quem não está logado: apresenta o app e leva ao login. */
export function BoasVindas() {
  const [atual, setAtual] = useState(0);
  const [pausado, setPausado] = useState(false);
  // incrementa quando a pessoa navega, para reiniciar a contagem do avanço automático
  const [interacao, setInteracao] = useState(0);
  const semMovimento = useSyncExternalStore(assinarMovimento, reduzirMovimento);
  const automatico = !pausado && !semMovimento;

  useEffect(() => {
    if (!automatico) return;
    const id = setInterval(
      () => setAtual((i) => (i + 1) % SLIDES.length),
      INTERVALO_MS,
    );
    return () => clearInterval(id);
  }, [automatico, interacao]);

  const irPara = (i: number) => {
    setAtual((i + SLIDES.length) % SLIDES.length);
    setInteracao((n) => n + 1);
  };

  const slide = SLIDES[atual];

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-280 items-center justify-between gap-4 px-6 pt-6">
        <div className="flex items-center gap-2.5">
          <Logo className="size-9" />
          <span className="font-display text-lg font-bold">FinTrack</span>
        </div>
        <Link
          to="/login"
          // -mr-4 compensa o px-4: o texto termina na mesma linha do conteúdo abaixo
          className="-mr-4 inline-flex min-h-11 items-center rounded-lg px-4 text-[15px] font-semibold text-slate-300 transition-colors hover:bg-secondary hover:text-foreground"
        >
          Já tenho conta
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-280 flex-1 flex-col justify-center gap-[clamp(24px,3vw,40px)] px-6 pt-[clamp(16px,3vw,40px)] pb-8">
        <section
          aria-roledescription="carrossel"
          aria-label="Como o FinTrack funciona"
        >
          <div
            key={atual}
            role="group"
            aria-roledescription="slide"
            aria-label={`${atual + 1} de ${SLIDES.length}: ${slide.titulo}`}
            className="flex flex-wrap items-center gap-x-14 gap-y-[clamp(24px,3vw,40px)] animate-in fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none"
          >
            <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-4">
              <span className="self-start rounded-full bg-blue-950 px-3 py-1.5 text-[13px] font-bold tracking-wide text-blue-300 uppercase">
                {slide.etiqueta}
              </span>
              <h1 className="font-display text-[clamp(32px,4.4vw,52px)] leading-[1.1] font-bold tracking-tight text-balance">
                {slide.titulo}
              </h1>
              <p className="max-w-115 text-[17px] leading-relaxed text-muted-foreground">
                {slide.texto}
              </p>
            </div>

            <div className="flex aspect-4/3 min-w-0 flex-[1_1_400px] items-center justify-center overflow-hidden rounded-[28px] border border-white/8 bg-slate-900">
              {slide.ilustracao}
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => irPara(atual - 1)}
              aria-label="Anterior"
              className={cn(botaoControle, "border border-white/12")}
            >
              <ChevronLeft className="size-5" />
            </button>
            <div className="flex items-center">
              {SLIDES.map((s, i) => (
                <button
                  key={s.titulo}
                  type="button"
                  onClick={() => irPara(i)}
                  aria-label={`Ir para o slide ${i + 1}: ${s.titulo}`}
                  aria-current={i === atual}
                  className="group inline-flex h-11 w-9 items-center justify-center focus-visible:outline-none"
                >
                  <span
                    className={cn(
                      "block h-2 rounded-full transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-ring",
                      i === atual
                        ? "w-6 bg-blue-400"
                        : "w-2 bg-slate-600 group-hover:bg-slate-400",
                    )}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => irPara(atual + 1)}
              aria-label="Próximo"
              className={cn(botaoControle, "border border-white/12")}
            >
              <ChevronRight className="size-5" />
            </button>
            {!semMovimento && (
              <button
                type="button"
                onClick={() => setPausado((p) => !p)}
                aria-label={
                  pausado ? "Retomar apresentação" : "Pausar apresentação"
                }
                className={cn(botaoControle, "ml-2 text-muted-foreground")}
              >
                {pausado ? (
                  <Play className="size-4.5 fill-current" />
                ) : (
                  <Pause className="size-4.5 fill-current" />
                )}
              </button>
            )}
          </div>

          <Link
            to="/login"
            className="inline-flex min-h-14 max-w-75 max-sm:max-w-none flex-[1_0_220px] items-center justify-center gap-2.5 rounded-[14px] bg-blue-600 px-7 font-display text-[17px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            Vamos começar
            <ArrowRight className="size-5" />
          </Link>
        </div>
      </main>
    </div>
  );
}
