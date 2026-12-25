"use client";

import { useId, useState } from "react";
import { LuClipboardPaste } from "react-icons/lu";

import {
  parsePastedRecoveryLink,
  type RecoveryTokens,
} from "@/lib/supabase-account";

/**
 * Campo para colar o link de recuperação dentro do app — alternativa
 * sem deep link nativo (que quebrava a abertura no POCO) e sem página
 * web pública, escolhida pelo Diogo em 25/12/2026. Válido: limpa o
 * campo e entrega os tokens para quem chamou (nada fica salvo nem
 * visível). Inválido/expirado: erro em pt-BR e o campo fica como está
 * para corrigir, sem sucesso falso.
 */
export default function PasteRecoveryLink({
  onTokens,
  showInstructions = true,
}: {
  onTokens: (tokens: RecoveryTokens) => void;
  showInstructions?: boolean;
}) {
  const inputId = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const { tokens, error: parseError } = parsePastedRecoveryLink(value);
    if (!tokens) {
      setError(
        parseError ??
          "Não consegui ler esse link. Copie o endereço completo e tente de novo.",
      );
      return;
    }
    setError("");
    setValue("");
    onTokens(tokens);
  };

  return (
    <div className="space-y-3">
      {showInstructions && (
        <div className="rounded-xl bg-sand px-4 py-3 text-sm leading-relaxed text-ink">
          <p className="font-extrabold">Já recebeu o e-mail?</p>
          <ol className="mt-1 list-decimal space-y-0.5 pl-5">
            <li>Abra o e-mail e toque no link de recuperação.</li>
            <li>
              Copie o endereço completo da página que abrir — mesmo se ela
              der erro ou mostrar “localhost”, é esse endereço mesmo.
            </li>
            <li>Volte aqui e cole o link abaixo.</li>
          </ol>
        </div>
      )}

      <div>
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted"
        >
          Colar link de recuperação
        </label>
        <textarea
          id={inputId}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Cole aqui o endereço copiado da página do link"
          rows={3}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="w-full break-all rounded-xl border-2 border-line bg-white px-4 py-3 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/70 focus:border-coral"
        />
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
        type="button"
        onClick={submit}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-coral px-6 text-sm font-extrabold text-coral-dark transition hover:bg-coral-soft"
      >
        <LuClipboardPaste size={17} aria-hidden="true" />
        Usar este link para criar nova senha
      </button>
    </div>
  );
}
