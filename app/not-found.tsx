import Link from "next/link";
import { LuPawPrint } from "react-icons/lu";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-[720px] flex-col items-center justify-center px-5 py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-coral-soft text-coral-dark">
        <LuPawPrint size={28} aria-hidden="true" />
      </span>
      <p className="mt-5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
        Erro 404
      </p>
      <h1 className="mt-2 font-display text-[34px] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[42px]">
        Oops! O cachorro enterrou essa página no quintal e esqueceu onde.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        A página que você procurou não existe ou mudou de lugar. Volte para a
        home e fareje um anfitrião.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3 text-sm font-extrabold text-white transition hover:bg-coral-dark"
      >
        Voltar para a home
      </Link>
    </div>
  );
}
