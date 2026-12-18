"use client";

import { useEffect } from "react";
import { LuBone } from "react-icons/lu";

interface ErrorStateProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const ErrorState: React.FC<ErrorStateProps> = ({ error, reset }) => {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-[720px] flex-col items-center justify-center px-5 py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-coral-soft text-coral-dark">
        <LuBone size={28} aria-hidden="true" />
      </span>
      <h1 className="mt-5 font-display text-[34px] font-semibold leading-tight tracking-[-0.02em] text-ink">
        Ops, alguém mordeu o cabo da internet.
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        Tenta de novo em instantes. Se o problema continuar, recarregue a
        página.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3 text-sm font-extrabold text-white transition hover:bg-coral-dark"
      >
        Tentar de novo
      </button>
    </div>
  );
};

export default ErrorState;
