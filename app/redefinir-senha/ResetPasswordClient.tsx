"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LuLock, LuPawPrint } from "react-icons/lu";
import toast from "react-hot-toast";

import { useAuthModal } from "@/app/hooks/usePetUI";
import {
  completePasswordReset,
  parseRecoveryUrl,
  type RecoveryTokens,
} from "@/lib/supabase-account";
import { useDemo } from "../components/pet/DemoProvider";
import PasteRecoveryLink from "../components/pet/PasteRecoveryLink";

const inputClass =
  "w-full rounded-xl border-2 border-line bg-white px-4 py-3 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/70 focus:border-coral";
const labelClass =
  "mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted";

export default function ResetPasswordClient() {
  const { refresh } = useDemo();
  const openAuth = useAuthModal((state) => state.open);
  const [tokens, setTokens] = useState<RecoveryTokens | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const parsedOnce = useRef(false);

  useEffect(() => {
    const parse = () => {
      const { tokens: found, error: urlError } = parseRecoveryUrl(
        window.location.href,
      );
      if (!found && !urlError && parsedOnce.current) return;
      parsedOnce.current = true;
      // Tokens não ficam na URL (histórico/compartilhamento): limpa já.
      if (window.location.hash || window.location.search) {
        window.history.replaceState(null, "", window.location.pathname);
      }
      setTokens(found);
      setLinkError(
        urlError ??
          (found
            ? null
            : "Este link de recuperação não é válido. Peça um novo e-mail em Esqueci minha senha."),
      );
      setChecked(true);
    };
    parse();
    // No APK o link do e-mail pode chegar com esta tela já aberta
    // (navegação suave troca só o fragmento): relê quando ele muda.
    window.addEventListener("hashchange", parse);
    return () => window.removeEventListener("hashchange", parse);
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (!tokens) return;
    if (password.length < 8) {
      setError("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }
    if (password !== confirm) {
      setError("As senhas não conferem. Confira e tente de novo.");
      return;
    }
    setLoading(true);
    try {
      await completePasswordReset(tokens, password);
      await refresh();
      setDone(true);
      toast.success("Senha alterada. Você já está na sua conta!");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Não foi possível trocar a senha agora.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[520px] px-4 py-10 sm:px-6">
      <div className="rounded-[28px] border border-line bg-white p-6 shadow-sm sm:p-8">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-coral-soft text-coral-dark">
          <LuPawPrint size={22} aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
          Criar nova senha
        </h1>

        {!checked ? (
          <p className="mt-3 text-sm text-muted">Conferindo o link...</p>
        ) : done ? (
          <>
            <p role="status" className="mt-3 text-sm leading-relaxed text-muted">
              Pronto! Sua senha foi alterada e você já entrou na sua conta.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark"
            >
              Voltar para a página inicial
            </Link>
          </>
        ) : linkError ? (
          <>
            <p
              role="alert"
              className="mt-4 rounded-xl bg-coral-soft px-4 py-3 text-sm font-bold leading-relaxed text-coral-dark"
            >
              {linkError}
            </p>
            <div className="mt-6">
              <PasteRecoveryLink
                onTokens={(pasted) => {
                  setTokens(pasted);
                  setLinkError(null);
                  setError("");
                }}
              />
            </div>
            <button
              type="button"
              onClick={() => openAuth("login")}
              className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark"
            >
              Pedir novo link
            </button>
          </>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-4">
            <p className="text-sm leading-relaxed text-muted">
              Escolha uma senha nova para a sua conta do HospedaPet.
            </p>
            <div>
              <label htmlFor="reset-password" className={labelClass}>
                Nova senha
              </label>
              <div className="relative">
                <LuLock
                  size={16}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="reset-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Mínimo de 8 caracteres"
                  autoComplete="new-password"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>
            <div>
              <label htmlFor="reset-confirm" className={labelClass}>
                Repita a nova senha
              </label>
              <div className="relative">
                <LuLock
                  size={16}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="reset-confirm"
                  type="password"
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  placeholder="A mesma senha de novo"
                  autoComplete="new-password"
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
              {loading ? "Salvando..." : "Salvar nova senha"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
