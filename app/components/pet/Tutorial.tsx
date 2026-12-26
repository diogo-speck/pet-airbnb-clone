"use client";

import { useEffect, useState } from "react";
import {
  LuCalendarCheck,
  LuHouse,
  LuMessageSquare,
  LuPawPrint,
  LuSearch,
  LuX,
} from "react-icons/lu";

import { useTutorial } from "@/app/hooks/usePetUI";
import { useFocusTrap } from "./useFocusTrap";

export const TUTORIAL_KEY = "hospedapet:tutorial-v1";

const STEPS = [
  {
    icon: LuPawPrint,
    title: "Bem-vindo ao HospedaPet",
    text: "Aqui o seu pet fica com anfitriões de verdade: hospedagem, creche, passeio e visita em casa. Este tutorial é rapidinho — e dá para pular.",
  },
  {
    icon: LuSearch,
    title: "Buscar um cantinho",
    text: "Na tela inicial, escolha o serviço, a cidade e as datas. Toque num espaço para ver fotos, avaliações e o preço — sem sair da lista.",
  },
  {
    icon: LuCalendarCheck,
    title: "Reservar e pagar",
    text: "Escolha as datas no espaço e confirme a reserva. Ela só fica confirmada depois do pagamento, e você acompanha tudo em Reservas.",
  },
  {
    icon: LuMessageSquare,
    title: "Conversar com o anfitrião",
    text: "Em Mensagens você combina os detalhes, conta como o seu pet é e pode pedir um encontro antes da estadia.",
  },
  {
    icon: LuHouse,
    title: "Também dá para hospedar",
    text: "Quer receber pets na sua casa? No seu perfil, toque em publicar espaço e conte como é o seu cantinho. Bom passeio!",
  },
] as const;

/**
 * Tutorial breve de primeira abertura: passos curtos, Pular sempre
 * visível, voltar/avançar e concluir. Não reaparece depois de
 * concluído ou pulado (guardado neste aparelho) e quem já usava o
 * app não é interrompido. Reabre pelo perfil ("Ver tutorial").
 * Acessível: diálogo rotulado, foco preso e devolvido, passo
 * anunciado para leitor de tela.
 */
export default function Tutorial() {
  const isOpen = useTutorial((state) => state.isOpen);
  const open = useTutorial((state) => state.open);
  const close = useTutorial((state) => state.close);
  const [step, setStep] = useState(0);
  const trapRef = useFocusTrap<HTMLDivElement>(isOpen);

  useEffect(() => {
    // Só primeira vez de verdade: se já viu/pulou, ou se já tem
    // dados de uso neste aparelho, não interrompe.
    try {
      if (window.localStorage.getItem(TUTORIAL_KEY)) return;
      const snapshot = window.localStorage.getItem("hospedapet-demo-v1");
      if (snapshot) {
        const data = JSON.parse(snapshot) as Record<string, unknown>;
        const hasUse =
          Boolean(data.user) ||
          ["favorites", "reservations", "pets", "myListings"].some(
            (key) => Array.isArray(data[key]) && (data[key] as unknown[]).length > 0,
          );
        if (hasUse) {
          window.localStorage.setItem(TUTORIAL_KEY, "visto");
          return;
        }
      }
      const timer = window.setTimeout(() => open(), 600);
      return () => window.clearTimeout(timer);
    } catch {
      // Sem acesso ao armazenamento, não bloqueia o app com tutorial.
    }
  }, [open]);

  const finish = () => {
    try {
      window.localStorage.setItem(TUTORIAL_KEY, "visto");
    } catch {
      // Se não der para guardar, só fecha desta vez.
    }
    setStep(0);
    close();
  };

  if (!isOpen) return null;
  const current = STEPS[step];
  const Icon = current.icon;
  const last = step === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[60] grid place-items-end bg-ink/50 backdrop-blur-[2px] sm:place-items-center">
      <div
        ref={trapRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tutorial-title"
        aria-describedby="tutorial-text"
        tabIndex={-1}
        className="sheet-in w-full max-w-md rounded-t-[28px] bg-cream p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl outline-none sm:rounded-[28px] sm:pb-6"
      >
        <div className="flex items-start justify-between gap-4">
          <span
            aria-hidden="true"
            className="grid h-14 w-14 place-items-center rounded-full bg-coral text-white"
          >
            <Icon size={27} strokeWidth={2.2} />
          </span>
          <button
            type="button"
            onClick={finish}
            className="inline-flex h-11 items-center gap-1 rounded-full px-3 text-sm font-extrabold text-coral-dark transition hover:bg-coral-soft"
          >
            Pular tutorial
            <LuX size={16} aria-hidden="true" />
          </button>
        </div>

        <p aria-live="polite" className="mt-5 text-xs font-extrabold uppercase tracking-wider text-muted">
          Passo {step + 1} de {STEPS.length}
        </p>
        <h2
          id="tutorial-title"
          className="mt-1 font-display text-[26px] font-semibold leading-tight text-ink"
        >
          {current.title}
        </h2>
        <p id="tutorial-text" className="mt-2 text-[15px] leading-relaxed text-ink/85">
          {current.text}
        </p>

        <div aria-hidden="true" className="mt-5 flex gap-1.5">
          {STEPS.map((item, index) => (
            <span
              key={item.title}
              className={`h-1.5 flex-1 rounded-full ${index <= step ? "bg-coral" : "bg-line"}`}
            />
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStep((value) => Math.max(0, value - 1))}
            disabled={step === 0}
            className="h-12 rounded-full px-5 text-sm font-extrabold text-ink transition hover:bg-sand disabled:opacity-35"
          >
            Voltar
          </button>
          <button
            type="button"
            onClick={() => (last ? finish() : setStep((value) => value + 1))}
            className="h-12 rounded-full bg-coral px-7 text-sm font-extrabold text-white transition hover:bg-coral-dark"
          >
            {last ? "Começar a usar" : "Avançar"}
          </button>
        </div>
      </div>
    </div>
  );
}
