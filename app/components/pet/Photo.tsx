"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { LuCamera, LuImageOff, LuTrash2 } from "react-icons/lu";

/**
 * Padrões sem foto pedidos pelo Diogo:
 * - perfil/anfitrião: clássico boneco sem foto de rede social;
 * - pet/espaço: tela cinza "ainda não tem imagem".
 * Nunca foto de estoque fingindo ser da pessoa, do pet ou do lugar.
 */

export function AvatarPhoto({
  src,
  alt = "",
  sizes = "64px",
  className = "object-cover",
}: {
  src?: string | null;
  alt?: string;
  sizes?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span
        role="img"
        aria-label={alt || "Sem foto de perfil"}
        className="absolute inset-0 grid place-items-center bg-[#d8dde3]"
      >
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="h-full w-full"
          preserveAspectRatio="xMidYMax meet"
        >
          <circle cx="50" cy="36" r="17" fill="#9aa5b1" />
          <path
            d="M14 100c3-22 18-32 36-32s33 10 36 32z"
            fill="#9aa5b1"
          />
        </svg>
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

export function EmptyPhoto({
  label = "Ainda não tem imagem",
  compact = false,
}: {
  label?: string;
  compact?: boolean;
}) {
  return (
    <span
      role="img"
      aria-label={label}
      className="absolute inset-0 grid place-items-center bg-[#e3e6ea] text-[#8a94a3]"
    >
      <span className="flex flex-col items-center gap-1.5 px-3 text-center">
        <LuImageOff size={compact ? 20 : 30} aria-hidden="true" />
        {!compact && (
          <span className="text-xs font-extrabold">{label}</span>
        )}
      </span>
    </span>
  );
}

/** Imagem que cai para a tela cinza se a foto falhar ao carregar. */
export function SafePhoto({
  src,
  alt,
  sizes,
  className = "object-cover",
  priority = false,
}: {
  src?: string | null;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <EmptyPhoto />;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

/**
 * Seletor de foto: preview local imediato, upload feito por quem chama
 * (onPick devolve a URL salva). Remover chama onRemove.
 */
export function PhotoPicker({
  src,
  label,
  busy = false,
  round = false,
  onPick,
  onRemove,
}: {
  src?: string | null;
  label: string;
  busy?: boolean;
  round?: boolean;
  onPick: (file: File) => void | Promise<void>;
  onRemove?: () => void | Promise<void>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const shown = preview ?? src ?? null;

  return (
    <div className="flex items-center gap-3">
      <span
        className={`relative block h-20 w-20 shrink-0 overflow-hidden bg-[#e3e6ea] ${
          round ? "rounded-full" : "rounded-2xl"
        }`}
      >
        {round ? (
          <AvatarPhoto src={shown} alt={label} sizes="80px" />
        ) : (
          <SafePhoto src={shown} alt={label} sizes="80px" />
        )}
      </span>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-coral px-4 text-xs font-extrabold text-white transition hover:bg-coral-dark disabled:opacity-50"
        >
          <LuCamera size={14} aria-hidden="true" />
          {busy ? "Enviando…" : shown ? "Trocar foto" : "Adicionar foto"}
        </button>
        {shown && onRemove && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setPreview(null);
              void onRemove();
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line px-4 text-xs font-extrabold text-coral-dark transition hover:bg-coral-soft disabled:opacity-50"
          >
            <LuTrash2 size={14} aria-hidden="true" />
            Remover
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label={label}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setPreview(URL.createObjectURL(file));
          void Promise.resolve(onPick(file)).finally(() =>
            setPreview(null),
          );
        }}
      />
    </div>
  );
}
