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
 * Email-and-password sign-in page with OAuth placeholders and no BottomNav.
 */
export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setFormError("Informe seu e-mail e sua senha de acesso.");
      return;
    }

    setIsSubmitting(true);

    try {
      await login({ email: trimmedEmail, password });
      router.push("/curador");
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.errors ?? {});
        setFormError(error.message);
      } else {
        setFormError("Não foi possível conectar ao servidor. Tente novamente.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-light-tint px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
          Acesso Exclusivo
        </span>
        <h1 className="font-serif text-[28px] font-medium leading-9 text-primary-container">
          Bem-vindo de volta
        </h1>
        <p className="max-w-[320px] font-sans text-[13px] leading-5 text-on-surface-variant">
          Acesse sua conta para planejar experiências gastronômicas inesquecíveis a
          dois na capital federal.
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
              htmlFor="login-email"
              className="font-sans text-[13px] font-semibold text-on-surface"
            >
              E-mail
            </label>
            <input
              id="login-email"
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
              htmlFor="login-password"
              className="font-sans text-[13px] font-semibold text-on-surface"
            >
              Senha de Acesso
            </label>
            <div className="relative flex items-center">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••••••"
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

          <Button
            type="submit"
            variant="primary"
            fullWidth
            disabled={isSubmitting}
          >
            {isSubmitting ? "Verificando convite..." : "Entrar"}
          </Button>
        </form>

        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-border-delicate" />
          <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-outline">
            ou acesse com
          </span>
          <span className="h-px flex-1 bg-border-delicate" />
        </div>

        <OAuthButtons mode="login" />

        <div className="flex flex-col items-center gap-2 pt-1 text-center">
          <p className="font-sans text-[13px] text-on-surface-variant">
            Ainda não possui acesso?{" "}
            <Link
              href="/cadastro"
              className="font-semibold text-secondary hover:text-primary-container"
            >
              Cadastre-se
            </Link>
          </p>
          <Link
            href="/curador"
            className="font-sans text-[12px] font-semibold text-on-surface-variant hover:text-primary-container"
          >
            Explorar o Curador como visitante
          </Link>
        </div>
      </Card>
    </div>
  );
}
