import { LuPawPrint } from "react-icons/lu";

const Loading = () => {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-[1160px] flex-col items-center justify-center px-5 py-16 text-center">
      <span className="grid h-16 w-16 animate-bounce place-items-center rounded-full bg-coral-soft text-coral-dark">
        <LuPawPrint size={28} aria-hidden="true" />
      </span>
      <p className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
        Espalhando os petiscos...
      </p>
      <p className="mt-1 text-sm text-muted">Já já a toca fica pronta.</p>
    </div>
  );
};

export default Loading;
