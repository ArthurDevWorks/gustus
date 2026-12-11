"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api/client";

/**
 * Account registration page using name, email, and password without requesting CPF.
 */
export default function CadastroPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const validateClientSide = (): string | null => {
    if (!name.trim()) {
      return "Informe seu nome completo.";
    }

    if (!email.trim()) {
      return "Informe um endereço de e-mail válido.";
    }

    if (password.length < 8) {
      return "A senha deve ter pelo menos 8 caracteres.";
    }

    if (password !== passwordConfirmation) {
      return "A confirmação de senha não confere.";
    }

    return null;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const validationMessage = validateClientSide();

    if (validationMessage) {
      setFormError(validationMessage);
      return;
    }

    setIsSubmitting(true);

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        password_confirmation: passwordConfirmation,
      });

      router.push("/curador");
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.errors ?? {});
        setFormError(error.message);
      } else {
        setFormError("Não foi possível criar sua conta. Tente novamente.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-light-tint px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
          Novo Membro
        </span>
        <h1 className="font-serif text-[28px] font-medium leading-9 text-primary-container">
          Crie sua conta Gustus
        </h1>
        <p className="max-w-[330px] font-sans text-[13px] leading-5 text-on-surface-variant">
          Salve preferências de quem divide a mesa com você e receba curadorias
          sob medida no Distrito Federal.
        </p>
      </header>

      <Card className="flex flex-col gap-5">
        <form
          noValidate
          onSubmit={(event) => void handleSubmit(event)}
          className="flex flex-col gap-4"
        >
          {formError ? (
            <div
              role="alert"
              className="rounded-[0.5rem] border border-error/30 bg-wine-soft-tint px-3.5 py-2.5 font-sans text-[13px] leading-5 text-error"
            >
              {formError}
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-name"
              className="font-sans text-[13px] font-semibold text-on-surface"
            >
              Nome completo
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Lucas Andrade"
              required
              className="h-12 rounded-[0.5rem] border border-border-delicate bg-surface-card px-4 font-sans text-[15px] text-on-surface placeholder:text-outline focus:border-primary-container focus:outline-none focus:ring-3 focus:ring-primary-container/10"
            />
            {fieldErrors.name?.[0] ? (
              <p className="font-sans text-[12px] text-error">
                {fieldErrors.name[0]}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-email"
              className="font-sans text-[13px] font-semibold text-on-surface"
            >
              E-mail
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="voce@gustus.com.br"
              required
              className="h-12 rounded-[0.5rem] border border-border-delicate bg-surface-card px-4 font-sans text-[15px] text-on-surface placeholder:text-outline focus:border-primary-container focus:outline-none focus:ring-3 focus:ring-primary-container/10"
            />
            {fieldErrors.email?.[0] ? (
              <p className="font-sans text-[12px] text-error">
                {fieldErrors.email[0]}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-password"
              className="font-sans text-[13px] font-semibold text-on-surface"
            >
              Senha
            </label>
            <div className="relative flex items-center">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Mínimo 8 caracteres"
                required
                className="h-12 w-full rounded-[0.5rem] border border-border-delicate bg-surface-card pl-4 pr-20 font-sans text-[15px] text-on-surface placeholder:text-outline focus:border-primary-container focus:outline-none focus:ring-3 focus:ring-primary-container/10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-3 font-sans text-[12px] font-semibold text-secondary hover:text-primary-container cursor-pointer"
              >
                {showPassword ? "Ocultar" : "Mostrar"}
              </button>
            </div>
            {fieldErrors.password?.[0] ? (
              <p className="font-sans text-[12px] text-error">
                {fieldErrors.password[0]}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-password-confirm"
              className="font-sans text-[13px] font-semibold text-on-surface"
            >
              Confirmar senha
            </label>
            <input
              id="register-password-confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={passwordConfirmation}
              onChange={(event) => setPasswordConfirmation(event.target.value)}
              placeholder="Repita sua senha"
              required
              className="h-12 rounded-[0.5rem] border border-border-delicate bg-surface-card px-4 font-sans text-[15px] text-on-surface placeholder:text-outline focus:border-primary-container focus:outline-none focus:ring-3 focus:ring-primary-container/10"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            fullWidth
            disabled={isSubmitting}
          >
            {isSubmitting ? "Preparando sua mesa..." : "Criar conta"}
          </Button>
        </form>

        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-border-delicate" />
          <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-outline">
            ou cadastre-se com
          </span>
          <span className="h-px flex-1 bg-border-delicate" />
        </div>

        <OAuthButtons mode="register" />

        <div className="flex flex-col items-center gap-2 pt-1 text-center">
          <p className="font-sans text-[13px] text-on-surface-variant">
            Já possui uma conta?{" "}
            <Link
              href="/login"
              className="font-semibold text-secondary hover:text-primary-container"
            >
              Entrar
            </Link>
          </p>
          <Link
            href="/curador"
            className="font-sans text-[12px] font-semibold text-on-surface-variant hover:text-primary-container"
          >
            Voltar ao Curador
          </Link>
        </div>
      </Card>
    </div>
  );
}
