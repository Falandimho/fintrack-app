import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { CircleAlert, Clock, LoaderCircle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";
import { ApiError, entrar } from "@/lib/api.ts";
import { iniciarSessao, sessaoExpirou } from "@/lib/sessao.ts";
import { AuthLayout } from "./AuthLayout.tsx";
import { CampoSenha } from "@/components/CampoSenha/CampoSenha.tsx";

type Erros = Partial<Record<"email" | "senha", string>>;

export function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState<Erros>({});
  const [erroApi, setErroApi] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [expirou] = useState(sessaoExpirou);

  const enviar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const encontrados: Erros = {};
    if (!email.trim()) encontrados.email = "Informe seu e-mail.";
    if (!senha) encontrados.senha = "Informe sua senha.";
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    setErroApi("");
    try {
      // ao iniciar a sessão, a rota pública redireciona para o painel
      iniciarSessao(await entrar({ email: email.trim(), senha }));
    } catch (error) {
      setErroApi(
        error instanceof ApiError ? error.message : "Erro inesperado.",
      );
      setEnviando(false);
    }
  };

  return (
    <AuthLayout
      title="Entrar"
      description="Acesse seu painel de receitas e despesas."
      footer={
        <span>
          Ainda não tem conta?{" "}
          <Link
            to="/cadastro"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Criar conta
          </Link>
        </span>
      }
    >
      <form noValidate onSubmit={enviar}>
        <FieldGroup>
          {expirou && !erroApi && (
            <Alert>
              <Clock />
              <AlertTitle>Sua sessão expirou</AlertTitle>
              <AlertDescription>
                Entre novamente para continuar.
              </AlertDescription>
            </Alert>
          )}
          {erroApi && (
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>Não foi possível entrar</AlertTitle>
              <AlertDescription>{erroApi}</AlertDescription>
            </Alert>
          )}

          <Field data-invalid={!!erros.email}>
            <FieldLabel htmlFor="email">E-mail</FieldLabel>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="voce@exemplo.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErros((atuais) => ({ ...atuais, email: undefined }));
              }}
              aria-invalid={!!erros.email}
              aria-describedby={erros.email ? "email-erro" : undefined}
            />
            <FieldError id="email-erro">{erros.email}</FieldError>
          </Field>

          <Field data-invalid={!!erros.senha}>
            <FieldLabel htmlFor="senha">Senha</FieldLabel>
            <CampoSenha
              id="senha"
              autoComplete="current-password"
              value={senha}
              onChange={(e) => {
                setSenha(e.target.value);
                setErros((atuais) => ({ ...atuais, senha: undefined }));
              }}
              aria-invalid={!!erros.senha}
              aria-describedby={erros.senha ? "senha-erro" : undefined}
            />
            <FieldError id="senha-erro">{erros.senha}</FieldError>
          </Field>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={enviando}
          >
            {enviando && <LoaderCircle className="animate-spin" />}
            {enviando ? "Entrando…" : "Entrar"}
          </Button>
        </FieldGroup>
      </form>
    </AuthLayout>
  );
}
