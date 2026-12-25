"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LuLock, LuMail, LuPawPrint, LuPhone, LuUser, LuX } from "react-icons/lu";
import toast from "react-hot-toast";

import { useAuthModal } from "@/app/hooks/usePetUI";
import {
  requestPasswordReset,
  type RecoveryTokens,
} from "@/lib/supabase-account";
import { useDemo } from "./DemoProvider";
import PasteRecoveryLink from "./PasteRecoveryLink";

const inputClass =
  "w-full rounded-xl border-2 border-line bg-white px-4 py-3 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/70 focus:border-coral";
const labelClass =
  "mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted";

const AuthModal = () => {
  const isOpen = useAuthModal((state) => state.isOpen);

  if (!isOpen) {
    return null;
  }

  return <AuthDialog />;
};

const AuthDialog = () => {
  const mode = useAuthModal((state) => state.mode);
  const open = useAuthModal((state) => state.open);
  const close = useAuthModal((state) => state.close);
  const router = useRouter();
  const { refresh, authMode, signIn, signUp } = useDemo();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [close]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (mode === "register" && name.trim().length < 2) {
      setError("Informe seu nome completo.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Informe um e-mail válido.");
      return;
    }

    if (password.length < 8) {
      setError("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }

    setLoading(true);

    try {
      if (authMode === "supabase") {
        if (mode === "register") {
          await signUp({
            name: name.trim(),
            phone: phone.trim() || undefined,
            email: email.trim(),
            password,
          });
        } else {
          await signIn(email.trim(), password);
        }
      } else {
        const response = await fetch(
          mode === "register" ? "/api/auth/register" : "/api/auth/login",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: name.trim(),
              phone: phone.trim(),
              email: email.trim(),
              password,
            }),
          },
        );
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            typeof data?.error === "string"
              ? data.error
              : "Não foi possível continuar.",
          );
        }
      }

      await refresh();
      toast.success(
        mode === "register"
          ? "Conta criada. Bem-vindo ao HospedaPet!"
          : "Que bom te ver de novo!",
      );
      close();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Não foi possível continuar.",
      );
    } finally {
      setLoading(false);
    }
  };

  const submitForgot = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Informe um e-mail válido.");
      return;
    }
    setLoading(true);
    try {
      // Só confirma depois que a API aceita o pedido. A mensagem é
      // genérica de propósito: não revela se o e-mail tem conta.
      await requestPasswordReset(email.trim());
      setForgotSent(true);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Não foi possível enviar agora. Tente de novo.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Link colado válido: vai para a tela de nova senha pelo router
  // (navegação suave, como nas outras rotas do APK). Os tokens vão no
  // fragmento, igual ao retorno do e-mail, e a tela os limpa da URL
  // assim que lê — nada fica salvo nem visível aqui.
  const openResetWithPastedLink = (tokens: RecoveryTokens) => {
    const hash = new URLSearchParams({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
      type: "recovery",
    }).toString();
    close();
    router.push(`/redefinir-senha/#${hash}`);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/45 p-0 pt-[env(safe-area-inset-top)] backdrop-blur-[2px] sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          close();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={mode === "register" ? "Criar conta no HospedaPet" : "Entrar no HospedaPet"}
        className="flex max-h-[94vh] w-full max-w-[460px] flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-coral-soft text-coral-dark">
              <LuPawPrint size={19} aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-xl font-semibold tracking-[-0.02em] text-ink">
                {forgot
                  ? "Esqueci minha senha"
                  : mode === "register"
                    ? "Criar conta"
                    : "Entrar no HospedaPet"}
              </p>
              <p className="text-xs text-muted">
                {forgot
                  ? "A gente manda um link para criar uma nova."
                  : mode === "register"
                    ? "Leva menos de um minuto."
                    : "Use seu e-mail e senha."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Fechar"
            className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-sand hover:text-ink"
          >
            <LuX size={19} aria-hidden="true" />
          </button>
        </div>

        {!forgot && (
        <div className="flex border-b border-line px-4">
          <button
            type="button"
            onClick={() => {
              setError("");
              open("login");
            }}
            className={`relative flex-1 px-2 py-3.5 text-sm font-extrabold transition ${
              mode === "login" ? "text-ink" : "text-muted hover:text-ink"
            }`}
          >
            Entrar
            <span
              className={`absolute inset-x-2 bottom-0 h-[3px] rounded-full ${
                mode === "login" ? "bg-coral" : "bg-transparent"
              }`}
            />
          </button>
          <button
            type="button"
            onClick={() => {
              setError("");
              open("register");
            }}
            className={`relative flex-1 px-2 py-3.5 text-sm font-extrabold transition ${
              mode === "register" ? "text-ink" : "text-muted hover:text-ink"
            }`}
          >
            Criar conta
            <span
              className={`absolute inset-x-2 bottom-0 h-[3px] rounded-full ${
                mode === "register" ? "bg-coral" : "bg-transparent"
              }`}
            />
          </button>
        </div>
        )}

        {forgot ? (
          <form
            onSubmit={submitForgot}
            className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6"
          >
            {forgotSent ? (
              <>
                <p
                  role="status"
                  className="rounded-xl bg-sand px-4 py-3 text-sm font-bold leading-relaxed text-ink"
                >
                  Se este e-mail tiver uma conta no HospedaPet, você vai
                  receber um link para criar uma nova senha. O link vale
                  por 1 hora — confira também a caixa de spam.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setForgot(false);
                    setForgotSent(false);
                    setError("");
                  }}
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark"
                >
                  Voltar para entrar
                </button>
              </>
            ) : (
              <>
                <div>
                  <label htmlFor="auth-forgot-email" className={labelClass}>
                    E-mail da conta
                  </label>
                  <div className="relative">
                    <LuMail
                      size={16}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-forgot-email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="voce@email.com"
                      autoComplete="email"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl bg-coral-soft px-3.5 py-2.5 text-sm font-bold text-coral-dark"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Enviando..." : "Enviar link de recuperação"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setForgot(false);
                    setError("");
                  }}
                  className="w-full text-center text-sm font-extrabold text-coral-dark transition hover:underline"
                >
                  Lembrei minha senha
                </button>
              </>
            )}

            <div className="border-t border-line pt-4">
              <PasteRecoveryLink onTokens={openResetWithPastedLink} />
            </div>
          </form>
        ) : (
        <form
          onSubmit={submit}
          className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6"
        >
          {mode === "register" && (
            <>
              <div>
                <label htmlFor="auth-name" className={labelClass}>
                  Nome completo
                </label>
                <div className="relative">
                  <LuUser
                    size={16}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Como podemos te chamar?"
                    autoComplete="name"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-phone" className={labelClass}>
                  Telefone (opcional)
                </label>
                <div className="relative">
                  <LuPhone
                    size={16}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-phone"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="(11) 99999-0000"
                    autoComplete="tel"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label htmlFor="auth-email" className={labelClass}>
              E-mail
            </label>
            <div className="relative">
              <LuMail
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="voce@email.com"
                autoComplete="email"
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-password" className={labelClass}>
              Senha
            </label>
            <div className="relative">
              <LuLock
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Mínimo de 8 caracteres"
                autoComplete={
                  mode === "register" ? "new-password" : "current-password"
                }
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>

          {mode === "login" && authMode === "supabase" && (
            <div className="-mt-1 text-right">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setForgot(true);
                }}
                className="text-sm font-extrabold text-coral-dark transition hover:underline"
              >
                Esqueci minha senha
              </button>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-coral-soft px-3.5 py-2.5 text-sm font-bold text-coral-dark"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Aguarde..."
              : mode === "register"
                ? "Criar conta"
                : "Entrar"}
          </button>

          <p className="text-center text-xs leading-relaxed text-muted">
            {mode === "register"
              ? "Ao criar a conta, seus favoritos, pets e reservas deste navegador passam a ficar salvos nela."
              : "Ainda não tem conta? Use a aba Criar conta."}
          </p>
        </form>
        )}
      </div>
    </div>
  );
};

export default AuthModal;
