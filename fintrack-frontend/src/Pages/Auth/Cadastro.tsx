import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { CircleAlert, LoaderCircle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";
import { ApiError, cadastrar } from "@/lib/api.ts";
import { iniciarSessao } from "@/lib/sessao.ts";
import { AuthLayout } from "./AuthLayout.tsx";
import { CampoSenha } from "@/components/CampoSenha/CampoSenha.tsx";

// mesmas regras do backend
const SENHA_MIN = 8;
const SENHA_MAX_BYTES = 72;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Valores {
  nome: string;
  email: string;
  senha: string;
  confirmacao: string;
}
type Erros = Partial<Record<keyof Valores, string>>;

function validar(v: Valores): Erros {
  const erros: Erros = {};
  if (!v.nome.trim()) erros.nome = "Informe seu nome.";
  else if (v.nome.trim().length > 100)
    erros.nome = "Use no máximo 100 caracteres.";
  if (!EMAIL.test(v.email.trim())) erros.email = "Informe um e-mail válido.";
  if (v.senha.length < SENHA_MIN)
    erros.senha = `Use pelo menos ${SENHA_MIN} caracteres.`;
  else if (new TextEncoder().encode(v.senha).length > SENHA_MAX_BYTES)
    erros.senha = `Use no máximo ${SENHA_MAX_BYTES} caracteres.`;
  if (!erros.senha && v.confirmacao !== v.senha)
    erros.confirmacao = "As senhas não conferem.";
  return erros;
}

export function Cadastro() {
  const [valores, setValores] = useState<Valores>({
    nome: "",
    email: "",
    senha: "",
    confirmacao: "",
  });
  const [erros, setErros] = useState<Erros>({});
  const [erroApi, setErroApi] = useState("");
  const [enviando, setEnviando] = useState(false);

  const campo = (nome: keyof Valores) => ({
    id: nome,
    value: valores[nome],
    onChange: (e: { target: { value: string } }) => {
      setValores((v) => ({ ...v, [nome]: e.target.value }));
      setErros((atuais) => ({ ...atuais, [nome]: undefined }));
    },
    "aria-invalid": !!erros[nome],
    "aria-describedby": erros[nome] ? `${nome}-erro` : undefined,
  });

  const enviar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const encontrados = validar(valores);
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    setErroApi("");
    try {
      iniciarSessao(
        await cadastrar({
          nome: valores.nome.trim(),
          email: valores.email.trim(),
          senha: valores.senha,
        }),
      );
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setErros({ email: error.message });
      } else {
        setErroApi(
          error instanceof ApiError ? error.message : "Erro inesperado.",
        );
      }
      setEnviando(false);
    }
  };

  return (
    <AuthLayout
      title="Criar conta"
      description="Comece a organizar suas receitas e despesas."
      footer={
        <span>
          Já tem conta?{" "}
          <Link
            to="/login"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Entrar
          </Link>
        </span>
      }
    >
      <form noValidate onSubmit={enviar}>
        <FieldGroup>
          {erroApi && (
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>Não foi possível criar a conta</AlertTitle>
              <AlertDescription>{erroApi}</AlertDescription>
            </Alert>
          )}

          <Field data-invalid={!!erros.nome}>
            <FieldLabel htmlFor="nome">Nome</FieldLabel>
            <Input
              {...campo("nome")}
              autoComplete="name"
              autoFocus
              maxLength={100}
            />
            <FieldError id="nome-erro">{erros.nome}</FieldError>
          </Field>

          <Field data-invalid={!!erros.email}>
            <FieldLabel htmlFor="email">E-mail</FieldLabel>
            <Input
              {...campo("email")}
              type="email"
              autoComplete="email"
              placeholder="voce@exemplo.com"
            />
            <FieldError id="email-erro">{erros.email}</FieldError>
          </Field>

          <Field data-invalid={!!erros.senha}>
            <FieldLabel htmlFor="senha">Senha</FieldLabel>
            <CampoSenha {...campo("senha")} autoComplete="new-password" />
            {erros.senha ? (
              <FieldError id="senha-erro">{erros.senha}</FieldError>
            ) : (
              <FieldDescription>
                Mínimo de {SENHA_MIN} caracteres.
              </FieldDescription>
            )}
          </Field>

          <Field data-invalid={!!erros.confirmacao}>
            <FieldLabel htmlFor="confirmacao">Confirmar senha</FieldLabel>
            <CampoSenha {...campo("confirmacao")} autoComplete="new-password" />
            <FieldError id="confirmacao-erro">{erros.confirmacao}</FieldError>
          </Field>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={enviando}
          >
            {enviando && <LoaderCircle className="animate-spin" />}
            {enviando ? "Criando conta…" : "Criar conta"}
          </Button>
        </FieldGroup>
      </form>
    </AuthLayout>
  );
}
