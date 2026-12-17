import { useState, type FormEvent } from "react";
import { useOutletContext } from "react-router";
import {
  CircleAlert,
  LoaderCircle,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

import type { LayoutContext } from "@/App.tsx";
import { useCategorias } from "@/hooks/use-categorias.ts";
import {
  ApiError,
  criarCategoria,
  editarCategoria,
  excluirCategoria,
  type Categoria,
  type Lancamento,
  type TipoLancamento,
} from "@/lib/api.ts";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert.tsx";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog.tsx";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.tsx";

const TIPOS: { tipo: TipoLancamento; titulo: string; icon: LucideIcon }[] = [
  { tipo: "RECEITA", titulo: "Receitas", icon: TrendingUp },
  { tipo: "DESPESA", titulo: "Despesas", icon: TrendingDown },
];

const mesmoNome = (a: string, b: string) =>
  a.trim().localeCompare(b.trim(), "pt-BR", { sensitivity: "base" }) === 0;

/* Personalizadas primeiro; dentro de cada grupo, ordem alfabética. */
const ordenar = (a: Categoria, b: Categoria) =>
  Number(a.defaultCategory) - Number(b.defaultCategory) ||
  a.nome.localeCompare(b.nome, "pt-BR");

/*
 * Lançamentos guardam a categoria pelo nome; contamos o uso por nome + tipo.
 * Se uma personalizada tiver o mesmo nome de uma padrão, a contagem pode sobrar
 * (nunca faltar), o que basta para impedir exclusões que o banco recusaria.
 */
const usoPorCategoria = (lancamentos: Lancamento[]) => {
  const uso = new Map<string, number>();
  for (const l of lancamentos) {
    const chave = `${l.tipo}:${l.categoria}`;
    uso.set(chave, (uso.get(chave) ?? 0) + 1);
  }
  return (c: Categoria) => uso.get(`${c.tipo}:${c.nome}`) ?? 0;
};

const plural = (n: number, um: string, varios: string) =>
  `${n} ${n === 1 ? um : varios}`;

type Edicao = { modo: "criar"; tipo: TipoLancamento } | { modo: "editar"; categoria: Categoria };

export function Categorias() {
  const { lancamentos } = useOutletContext<LayoutContext>();
  const { categorias, status, erro, recarregar, atualizar } = useCategorias();

  const [edicao, setEdicao] = useState<Edicao | null>(null);
  const [paraExcluir, setParaExcluir] = useState<Categoria | null>(null);

  const usos = usoPorCategoria(lancamentos.lancamentos);
  const personalizadas = categorias.filter((c) => !c.defaultCategory).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Suas categorias</CardTitle>
        <CardDescription>
          {status === "ready"
            ? `${plural(categorias.length, "categoria", "categorias")} · ${plural(personalizadas, "personalizada", "personalizadas")}`
            : "Organize receitas e despesas"}
        </CardDescription>
        <CardAction>
          <Button
            size="sm"
            disabled={status !== "ready"}
            onClick={() => setEdicao({ modo: "criar", tipo: "DESPESA" })}
          >
            <Plus />
            Nova categoria
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent>
        {status === "error" && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Não foi possível carregar as categorias</AlertTitle>
            <AlertDescription>
              <p>{erro}</p>
              <Button variant="outline" size="sm" onClick={recarregar}>
                <RotateCcw />
                Tentar novamente
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {status !== "error" && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {TIPOS.map(({ tipo, titulo, icon: Icon }) => {
              const doTipo = categorias.filter((c) => c.tipo === tipo).sort(ordenar);
              const receita = tipo === "RECEITA";

              return (
                <section key={tipo} className="flex flex-col rounded-lg border">
                  <header className="flex items-center gap-3 border-b px-4 py-3">
                    <div
                      className={cn(
                        "flex size-8 items-center justify-center rounded-lg [&_svg]:size-4",
                        receita ? "bg-income/12 text-income" : "bg-expense/12 text-expense",
                      )}
                    >
                      <Icon />
                    </div>
                    <h2 className="font-sans text-sm font-semibold">{titulo}</h2>
                    {status === "ready" && (
                      <span className="text-xs text-muted-foreground">{doTipo.length}</span>
                    )}
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="ml-auto text-muted-foreground"
                      aria-label={`Nova categoria de ${titulo.toLowerCase()}`}
                      disabled={status !== "ready"}
                      onClick={() => setEdicao({ modo: "criar", tipo })}
                    >
                      <Plus />
                    </Button>
                  </header>

                  {status === "loading" ? (
                    <div className="flex flex-col gap-2 p-3">
                      {Array.from({ length: 6 }, (_, i) => (
                        <Skeleton key={i} className="h-9 w-full" />
                      ))}
                    </div>
                  ) : (
                    <ul className="divide-y">
                      {doTipo.map((categoria) => (
                        <LinhaCategoria
                          key={categoria.id}
                          categoria={categoria}
                          uso={usos(categoria)}
                          onEditar={() => setEdicao({ modo: "editar", categoria })}
                          onExcluir={() => setParaExcluir(categoria)}
                        />
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </CardContent>

      <DialogCategoria
        edicao={edicao}
        categorias={categorias}
        onFechar={() => setEdicao(null)}
        onSalvo={(renomeou) => {
          atualizar();
          // a listagem mostra a categoria pelo nome: busca de novo para refletir
          if (renomeou) lancamentos.atualizar();
        }}
      />

      <DialogExcluir
        categoria={paraExcluir}
        uso={paraExcluir ? usos(paraExcluir) : 0}
        onFechar={() => setParaExcluir(null)}
        onExcluido={atualizar}
      />
    </Card>
  );
}

function LinhaCategoria({
  categoria,
  uso,
  onEditar,
  onExcluir,
}: {
  categoria: Categoria;
  uso: number;
  onEditar: () => void;
  onExcluir: () => void;
}) {
  return (
    <li className="flex min-h-11 items-center gap-3 px-4 py-1.5 text-sm transition-colors hover:bg-muted/50">
      {/* no celular o uso fica sob o nome, para o nome não ser cortado */}
      <div className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center sm:gap-3">
        <span className="min-w-0 truncate sm:flex-1">{categoria.nome}</span>
        {uso > 0 && (
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {plural(uso, "lançamento", "lançamentos")}
          </span>
        )}
      </div>
      {categoria.defaultCategory ? (
        <Badge variant="outline" className="text-muted-foreground" title="Categorias padrão não podem ser alteradas">
          <Lock />
          Padrão
        </Badge>
      ) : (
        <div className="flex shrink-0 gap-0.5">
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
            aria-label={`Renomear ${categoria.nome}`}
            onClick={onEditar}
          >
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-destructive"
            aria-label={`Excluir ${categoria.nome}`}
            onClick={onExcluir}
          >
            <Trash2 />
          </Button>
        </div>
      )}
    </li>
  );
}

function DialogCategoria({
  edicao,
  categorias,
  onFechar,
  onSalvo,
}: {
  edicao: Edicao | null;
  categorias: Categoria[];
  onFechar: () => void;
  onSalvo: (renomeou: boolean) => void;
}) {
  // mantém o formulário na tela durante a animação de fechar
  const [exibida, setExibida] = useState(edicao);
  const [aberturas, setAberturas] = useState(0);
  if (edicao && edicao !== exibida) {
    setExibida(edicao);
    setAberturas((n) => n + 1);
  }

  return (
    <Dialog open={edicao !== null} onOpenChange={(aberto) => !aberto && onFechar()}>
      <DialogContent>
        {/* key: cada abertura começa com o formulário limpo */}
        {exibida && (
          <FormCategoria
            key={aberturas}
            edicao={exibida}
            categorias={categorias}
            onFechar={onFechar}
            onSalvo={onSalvo}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function FormCategoria({
  edicao,
  categorias,
  onFechar,
  onSalvo,
}: {
  edicao: Edicao;
  categorias: Categoria[];
  onFechar: () => void;
  onSalvo: (renomeou: boolean) => void;
}) {
  const editando = edicao.modo === "editar";
  const [nome, setNome] = useState(editando ? edicao.categoria.nome : "");
  const [tipo, setTipo] = useState<TipoLancamento>(
    editando ? edicao.categoria.tipo : edicao.tipo,
  );
  const [erroNome, setErroNome] = useState("");
  const [erroApi, setErroApi] = useState("");
  const [salvando, setSalvando] = useState(false);

  const validar = () => {
    const limpo = nome.trim();
    if (!limpo) return "Informe um nome.";
    const duplicada = categorias.some(
      (c) =>
        c.tipo === tipo &&
        mesmoNome(c.nome, limpo) &&
        !(editando && c.id === edicao.categoria.id),
    );
    if (duplicada) {
      return `Já existe uma categoria de ${tipo === "RECEITA" ? "receita" : "despesa"} com esse nome.`;
    }
    return "";
  };

  const enviar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problema = validar();
    setErroNome(problema);
    if (problema) return;

    if (editando && nome.trim() === edicao.categoria.nome) {
      onFechar(); // nada mudou
      return;
    }

    setSalvando(true);
    setErroApi("");
    try {
      if (editando) {
        await editarCategoria({ id: edicao.categoria.id, nome: nome.trim(), tipo });
      } else {
        await criarCategoria({ nome: nome.trim(), tipo });
      }
      onSalvo(editando);
      onFechar();
    } catch (error) {
      setErroApi(error instanceof ApiError ? error.message : "Erro inesperado.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <form noValidate onSubmit={enviar} className="grid gap-6">
      <DialogHeader>
        <DialogTitle>{editando ? "Renomear categoria" : "Nova categoria"}</DialogTitle>
        <DialogDescription>
          {editando
            ? "Os lançamentos desta categoria passam a exibir o novo nome."
            : "Use categorias para agrupar seus lançamentos nos relatórios."}
        </DialogDescription>
      </DialogHeader>

      <FieldGroup>
        {!editando && (
          <Field>
            <FieldLabel asChild>
              <span>Tipo</span>
            </FieldLabel>
            <ToggleGroup
              type="single"
              value={tipo}
              onValueChange={(valor) => {
                if (valor !== "RECEITA" && valor !== "DESPESA") return;
                setTipo(valor);
                setErroNome("");
              }}
              aria-label="Tipo da categoria"
              className="grid w-full grid-cols-2"
            >
              <ToggleGroupItem value="RECEITA" variant="income">
                <TrendingUp />
                Receita
              </ToggleGroupItem>
              <ToggleGroupItem value="DESPESA" variant="expense">
                <TrendingDown />
                Despesa
              </ToggleGroupItem>
            </ToggleGroup>
          </Field>
        )}

        <Field data-invalid={!!erroNome}>
          <FieldLabel htmlFor="nome-categoria">Nome</FieldLabel>
          <Input
            id="nome-categoria"
            autoFocus
            placeholder={tipo === "RECEITA" ? "Ex.: Aluguel recebido" : "Ex.: Assinaturas"}
            value={nome}
            maxLength={50}
            onChange={(e) => {
              setNome(e.target.value);
              setErroNome("");
            }}
            aria-invalid={!!erroNome}
          />
          <FieldError>{erroNome}</FieldError>
        </Field>

        {erroApi && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Não foi possível salvar</AlertTitle>
            <AlertDescription>{erroApi}</AlertDescription>
          </Alert>
        )}
      </FieldGroup>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onFechar} disabled={salvando}>
          Cancelar
        </Button>
        <Button type="submit" disabled={salvando}>
          {salvando && <LoaderCircle className="animate-spin" />}
          {editando ? "Salvar" : "Criar categoria"}
        </Button>
      </DialogFooter>
    </form>
  );
}

function DialogExcluir({
  categoria: aberta,
  uso: usoAtual,
  onFechar,
  onExcluido,
}: {
  categoria: Categoria | null;
  uso: number;
  onFechar: () => void;
  onExcluido: () => void;
}) {
  // mantém o último conteúdo durante a animação de fechar
  const [exibida, setExibida] = useState({ categoria: aberta, uso: usoAtual });
  if (aberta && (aberta !== exibida.categoria || usoAtual !== exibida.uso)) {
    setExibida({ categoria: aberta, uso: usoAtual });
  }
  const { categoria, uso } = exibida;

  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState("");

  const fechar = () => {
    setErro("");
    onFechar();
  };

  const confirmar = async () => {
    if (!categoria) return;
    setExcluindo(true);
    setErro("");
    try {
      await excluirCategoria(categoria.id);
      onExcluido();
      fechar();
    } catch (error) {
      // o banco recusa excluir categoria com lançamentos (chave estrangeira)
      setErro(
        error instanceof ApiError && error.status >= 500
          ? "O servidor recusou a exclusão. A categoria pode estar em uso."
          : error instanceof ApiError
            ? error.message
            : "Erro inesperado.",
      );
    } finally {
      setExcluindo(false);
    }
  };

  const emUso = uso > 0;

  return (
    <AlertDialog
      open={aberta !== null}
      onOpenChange={(abrir) => !abrir && !excluindo && fechar()}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {emUso ? "Categoria em uso" : `Excluir "${categoria?.nome}"?`}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {emUso
              ? `"${categoria?.nome}" está em ${plural(uso, "lançamento", "lançamentos")}. Exclua esses lançamentos antes de remover a categoria.`
              : "A categoria será removida. Não é possível desfazer."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {erro && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>{erro}</AlertTitle>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={excluindo}>
            {emUso ? "Fechar" : "Cancelar"}
          </AlertDialogCancel>
          {!emUso && (
            <AlertDialogAction
              variant="destructive"
              disabled={excluindo}
              onClick={(e) => {
                e.preventDefault(); // mantém aberto até a API responder
                void confirmar();
              }}
            >
              {excluindo && <LoaderCircle className="animate-spin" />}
              Excluir
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
