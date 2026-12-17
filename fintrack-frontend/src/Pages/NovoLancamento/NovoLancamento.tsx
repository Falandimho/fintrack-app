import { useState, type FormEvent } from "react";
import { useOutletContext } from "react-router";
import {
  CircleAlert,
  CircleCheck,
  LoaderCircle,
  RotateCcw,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import { useCategorias } from "@/hooks/use-categorias.ts";
import { ApiError, criarLancamento, type TipoLancamento } from "@/lib/api.ts";
import type { LayoutContext } from "@/App.tsx";
import { centsFromInput, formatBRL, formatCents, todayISO } from "@/lib/format.ts";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";
import { InputGroup, InputGroupAddon } from "@/components/ui/input-group.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.tsx";

type FormValues = {
  tipo: TipoLancamento;
  titulo: string;
  valorCents: number;
  categoriaId: string;
  data: string;
  descricao: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const emptyForm = (tipo: TipoLancamento = "DESPESA"): FormValues => ({
  tipo,
  titulo: "",
  valorCents: 0,
  categoriaId: "",
  data: todayISO(),
  descricao: "",
});

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.titulo.trim()) errors.titulo = "Informe um título.";
  if (values.valorCents <= 0) errors.valorCents = "Informe um valor maior que zero.";
  if (!values.categoriaId) errors.categoriaId = "Escolha uma categoria.";
  if (!values.data) errors.data = "Informe a data.";
  return errors;
}

export function NovoLancamento() {
  const { categorias, status, erro, recarregar } = useCategorias();
  const { lancamentos } = useOutletContext<LayoutContext>();

  const [values, setValues] = useState<FormValues>(() => emptyForm());
  const [errors, setErrors] = useState<FormErrors>({});
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<
    { tipo: "sucesso"; mensagem: string } | { tipo: "erro"; mensagem: string } | null
  >(null);

  const isReceita = values.tipo === "RECEITA";
  const categoriasDoTipo = categorias.filter((c) => c.tipo === values.tipo);
  const carregando = status === "loading";

  const setField = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setResultado(null);
  };

  const trocarTipo = (tipo: string) => {
    if (tipo !== "RECEITA" && tipo !== "DESPESA") return; // clique no item já ativo
    // categorias são por tipo: a escolhida deixa de valer
    setValues((prev) => ({ ...prev, tipo, categoriaId: "" }));
    setErrors((prev) => ({ ...prev, categoriaId: undefined }));
    setResultado(null);
  };

  const limpar = () => {
    setValues(emptyForm(values.tipo));
    setErrors({});
    setResultado(null);
  };

  const enviar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const encontrados = validate(values);
    setErrors(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    setResultado(null);
    try {
      await criarLancamento({
        tipo: values.tipo,
        titulo: values.titulo.trim(),
        descricao: values.descricao.trim(),
        categoriaId: Number(values.categoriaId),
        valor: values.valorCents / 100,
        data: values.data,
      });
      setResultado({
        tipo: "sucesso",
        mensagem: `${isReceita ? "Receita" : "Despesa"} "${values.titulo.trim()}" de ${formatBRL(values.valorCents / 100)} registrada.`,
      });
      setValues(emptyForm(values.tipo));
      lancamentos.atualizar(); // cards e listagem passam a incluir o novo lançamento
    } catch (error) {
      setResultado({
        tipo: "erro",
        mensagem: error instanceof ApiError ? error.message : "Erro inesperado.",
      });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>Dados do lançamento</CardTitle>
        <CardDescription>A descrição é opcional; os demais campos são obrigatórios.</CardDescription>
      </CardHeader>

      <form noValidate onSubmit={enviar} className="contents">
        <CardContent>
          <FieldGroup>
            {status === "error" && (
              <Alert variant="destructive">
                <CircleAlert />
                <AlertTitle>Não foi possível carregar as categorias</AlertTitle>
                <AlertDescription>
                  <p>{erro}</p>
                  <Button type="button" variant="outline" size="sm" onClick={recarregar}>
                    <RotateCcw />
                    Tentar novamente
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            <Field>
              <FieldLabel asChild>
                <span>Tipo</span>
              </FieldLabel>
              <ToggleGroup
                type="single"
                value={values.tipo}
                onValueChange={trocarTipo}
                aria-label="Tipo de lançamento"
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

            <div className="grid gap-6 sm:grid-cols-2">
              <Field data-invalid={!!errors.titulo}>
                <FieldLabel htmlFor="titulo">Título</FieldLabel>
                <Input
                  id="titulo"
                  placeholder={isReceita ? "Ex.: Salário de dezembro" : "Ex.: Mercado"}
                  value={values.titulo}
                  onChange={(e) => setField("titulo", e.target.value)}
                  aria-invalid={!!errors.titulo}
                  maxLength={100}
                />
                <FieldError>{errors.titulo}</FieldError>
              </Field>

              <Field data-invalid={!!errors.valorCents}>
                <FieldLabel htmlFor="valor">Valor</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>R$</InputGroupAddon>
                  <Input
                    id="valor"
                    inputMode="numeric"
                    placeholder="0,00"
                    className="tabular-nums"
                    value={formatCents(values.valorCents)}
                    onChange={(e) => setField("valorCents", centsFromInput(e.target.value))}
                    aria-invalid={!!errors.valorCents}
                  />
                </InputGroup>
                <FieldError>{errors.valorCents}</FieldError>
              </Field>

              <Field data-invalid={!!errors.categoriaId}>
                <FieldLabel htmlFor="categoria">Categoria</FieldLabel>
                <Select
                  value={values.categoriaId}
                  onValueChange={(id) => setField("categoriaId", id)}
                  disabled={status !== "ready"}
                >
                  <SelectTrigger
                    id="categoria"
                    className="w-full"
                    aria-invalid={!!errors.categoriaId}
                  >
                    <SelectValue
                      placeholder={carregando ? "Carregando…" : "Selecione"}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {categoriasDoTipo.map((categoria) => (
                      <SelectItem key={categoria.id} value={String(categoria.id)}>
                        {categoria.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError>{errors.categoriaId}</FieldError>
              </Field>

              <Field data-invalid={!!errors.data}>
                <FieldLabel htmlFor="data">Data</FieldLabel>
                <Input
                  id="data"
                  type="date"
                  value={values.data}
                  onChange={(e) => setField("data", e.target.value)}
                  aria-invalid={!!errors.data}
                  className="[&::-webkit-calendar-picker-indicator]:invert"
                />
                <FieldError>{errors.data}</FieldError>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="descricao">
                Descrição <span className="font-normal text-muted-foreground">(opcional)</span>
              </FieldLabel>
              <Textarea
                id="descricao"
                placeholder="Detalhes do lançamento"
                value={values.descricao}
                onChange={(e) => setField("descricao", e.target.value)}
                maxLength={255}
              />
            </Field>

            {resultado && (
              <Alert variant={resultado.tipo === "sucesso" ? "success" : "destructive"}>
                {resultado.tipo === "sucesso" ? <CircleCheck /> : <CircleAlert />}
                <AlertTitle>
                  {resultado.tipo === "sucesso"
                    ? "Lançamento salvo"
                    : "Não foi possível salvar"}
                </AlertTitle>
                <AlertDescription>{resultado.mensagem}</AlertDescription>
              </Alert>
            )}
          </FieldGroup>
        </CardContent>

        <CardFooter className="justify-end gap-2 border-t">
          <Button type="button" variant="outline" onClick={limpar} disabled={enviando}>
            Limpar
          </Button>
          <Button type="submit" disabled={enviando || status !== "ready"}>
            {enviando && <LoaderCircle className="animate-spin" />}
            {isReceita ? "Salvar receita" : "Salvar despesa"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
