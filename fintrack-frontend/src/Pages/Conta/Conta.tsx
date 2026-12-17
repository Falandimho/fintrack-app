import { useState, type FormEvent } from "react";
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";

import { CampoSenha } from "@/components/CampoSenha/CampoSenha.tsx";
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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field.tsx";
import { useSessao } from "@/hooks/use-sessao.ts";
import { ApiError, trocarSenha } from "@/lib/api.ts";
import { iniciarSessao } from "@/lib/sessao.ts";

// mesmas regras do backend
const SENHA_MIN = 8;
const SENHA_MAX_BYTES = 72;

interface Valores {
  atual: string;
  nova: string;
  confirmacao: string;
}
type Erros = Partial<Record<keyof Valores, string>>;

const VAZIO: Valores = { atual: "", nova: "", confirmacao: "" };

function validar(v: Valores): Erros {
  const erros: Erros = {};
  if (!v.atual) erros.atual = "Informe sua senha atual.";
  if (v.nova.length < SENHA_MIN)
    erros.nova = `Use pelo menos ${SENHA_MIN} caracteres.`;
  else if (new TextEncoder().encode(v.nova).length > SENHA_MAX_BYTES)
    erros.nova = `Use no máximo ${SENHA_MAX_BYTES} caracteres.`;
  else if (v.atual && v.nova === v.atual)
    erros.nova = "A nova senha deve ser diferente da atual.";
  if (!erros.nova && v.confirmacao !== v.nova)
    erros.confirmacao = "As senhas não conferem.";
  return erros;
}

export function Conta() {
  const usuario = useSessao()?.usuario;

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Dados da conta</CardTitle>
          <CardDescription>Usados para entrar no painel.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div className="grid gap-1">
              <dt className="text-muted-foreground">Nome</dt>
              <dd className="font-medium">{usuario?.nome}</dd>
            </div>
            <div className="grid gap-1">
              <dt className="text-muted-foreground">E-mail</dt>
              <dd className="font-medium break-all">{usuario?.email}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <FormTrocaSenha />
    </div>
  );
}

function FormTrocaSenha() {
  const [valores, setValores] = useState<Valores>(VAZIO);
  const [erros, setErros] = useState<Erros>({});
  const [erroApi, setErroApi] = useState("");
  const [sucesso, setSucesso] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const campo = (nome: keyof Valores) => ({
    id: nome,
    value: valores[nome],
    onChange: (e: { target: { value: string } }) => {
      setValores((v) => ({ ...v, [nome]: e.target.value }));
      setErros((atuais) => ({ ...atuais, [nome]: undefined }));
      setSucesso(false);
    },
    "aria-invalid": !!erros[nome],
    "aria-describedby": erros[nome] ? `${nome}-erro` : undefined,
  });

  const enviar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const encontrados = validar(valores);
    setErros(encontrados);
    setSucesso(false);
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    setErroApi("");
    try {
      // o servidor encerra as sessões antigas; esta continua com o token novo
      iniciarSessao(
        await trocarSenha({
          senhaAtual: valores.atual,
          novaSenha: valores.nova,
        }),
      );
      setValores(VAZIO);
      setSucesso(true);
    } catch (error) {
      const mensagem =
        error instanceof ApiError ? error.message : "Erro inesperado.";
      if (error instanceof ApiError && /senha atual/i.test(mensagem)) {
        setErros({ atual: mensagem });
      } else if (error instanceof ApiError && error.status === 400) {
        setErros({ nova: mensagem });
      } else {
        setErroApi(mensagem);
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Alterar senha</CardTitle>
        <CardDescription>
          Ao trocar a senha, você sai da conta em todos os outros dispositivos.
        </CardDescription>
      </CardHeader>
      <form noValidate onSubmit={enviar} className="contents">
        <CardContent>
          <FieldGroup>
            {sucesso && (
              <Alert variant="success">
                <CircleCheck />
                <AlertTitle>Senha alterada</AlertTitle>
                <AlertDescription>
                  As sessões abertas em outros lugares foram encerradas.
                </AlertDescription>
              </Alert>
            )}
            {erroApi && (
              <Alert variant="destructive">
                <CircleAlert />
                <AlertTitle>Não foi possível alterar a senha</AlertTitle>
                <AlertDescription>{erroApi}</AlertDescription>
              </Alert>
            )}

            <Field
              data-invalid={!!erros.atual}
              className="sm:max-w-[calc(50%-0.5rem)]"
            >
              <FieldLabel htmlFor="atual">Senha atual</FieldLabel>
              <CampoSenha {...campo("atual")} autoComplete="current-password" />
              <FieldError id="atual-erro">{erros.atual}</FieldError>
            </Field>

            <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
              <Field data-invalid={!!erros.nova}>
                <FieldLabel htmlFor="nova">Nova senha</FieldLabel>
                <CampoSenha {...campo("nova")} autoComplete="new-password" />
                {erros.nova ? (
                  <FieldError id="nova-erro">{erros.nova}</FieldError>
                ) : (
                  <FieldDescription>
                    Mínimo de {SENHA_MIN} caracteres.
                  </FieldDescription>
                )}
              </Field>

              <Field data-invalid={!!erros.confirmacao}>
                <FieldLabel htmlFor="confirmacao">
                  Confirmar nova senha
                </FieldLabel>
                <CampoSenha
                  {...campo("confirmacao")}
                  autoComplete="new-password"
                />
                <FieldError id="confirmacao-erro">
                  {erros.confirmacao}
                </FieldError>
              </Field>
            </div>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" disabled={enviando}>
            {enviando && <LoaderCircle className="animate-spin" />}
            {enviando ? "Salvando…" : "Alterar senha"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
