"use client";

import Link from "next/link";
import { useState } from "react";
import {
  LuArrowRight,
  LuCalendarDays,
  LuCheck,
  LuHandCoins,
  LuHeartHandshake,
  LuMessageSquare,
  LuPawPrint,
  LuShieldCheck,
  LuSparkles,
  LuStar,
} from "react-icons/lu";

import {
  SERVICE_IDS,
  SERVICE_META,
  SERVICE_PAGES,
} from "@/app/components/pet/data";
import { brl } from "@/app/components/pet/format";
import { useHostModal } from "@/app/hooks/usePetUI";
import useScrollToTop from "@/app/hooks/useScrollToTop";

const STEPS = [
  {
    icon: LuSparkles,
    title: "Publique seu espaço",
    text: "Escolha o serviço, a cidade, o preço por unidade, a capacidade e os pets que você recebe. Leva menos de dois minutos.",
  },
  {
    icon: LuMessageSquare,
    title: "Converse com tutores",
    text: "Responda mensagens, tire dúvidas sobre a rotina e combine tudo antes da reserva.",
  },
  {
    icon: LuHeartHandshake,
    title: "Faça um Meet & Greet",
    text: "Conheça o pet e o tutor em pessoa, sem custo e sem compromisso, antes de aceitar a reserva.",
  },
  {
    icon: LuHandCoins,
    title: "Receba por cuidar",
    text: "Você define o preço. O tutor paga o valor mais a taxa de serviço da plataforma (10% na demonstração).",
  },
];

const FAQ_ITEMS = [
  {
    question: "Quanto custa ser anfitrião?",
    answer:
      "Nada. Publicar seu espaço é gratuito. Na demonstração, o tutor paga o valor do serviço mais uma taxa de 10%, e o anfitrião recebe o valor que definiu.",
  },
  {
    question: "Quais serviços posso oferecer?",
    answer:
      "Hospedagem na sua casa, creche, passeio, visitas em casa, cuidado na casa do tutor e treinamento. Você escolhe o serviço principal ao publicar e pode oferecer mais de um.",
  },
  {
    question: "Preciso ter quintal?",
    answer:
      "Não. Muitos anfitriões cuidam em apartamentos e casas sem quintal. O perfil mostra as comodidades do lugar e o tutor filtra conforme a necessidade do pet.",
  },
  {
    question: "Como funcionam as avaliações?",
    answer:
      "Depois de uma reserva, o tutor pode avaliar a experiência. As avaliações aparecem no seu perfil e ajudam outros tutores a confiar em você.",
  },
];

const BecomeSitterClient = () => {
  useScrollToTop();
  const openHost = useHostModal((state) => state.onOpen);
  const [price, setPrice] = useState(120);
  const [bookings, setBookings] = useState(6);
  const gross = price * bookings;
  const net = Math.round(gross * 0.9);

  return (
    <div className="mx-auto w-full max-w-[1160px] px-5 pb-6 pt-8 sm:px-8 md:pt-12 lg:px-10">
      <section className="relative overflow-hidden rounded-[2.5rem] bg-moss px-6 py-10 text-cream sm:px-10 lg:px-14 lg:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-sun/15 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="paw-dots pointer-events-none absolute bottom-0 left-0 h-40 w-1/2 opacity-25"
        />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-cream/10 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-sun">
              <LuPawPrint size={14} aria-hidden="true" />
              Para quem tem espaço e coração
            </span>
            <h1 className="mt-5 font-display text-[40px] font-semibold leading-[1.02] tracking-[-0.025em] sm:text-[52px]">
              Transforme seu colo
              <br />
              <em className="font-light text-sun">em cuidado.</em>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-cream/80">
              Abra sua casa ou ofereça seu tempo para cuidar de cães e gatos.
              Você define o preço, os dias e o tipo de pet que recebe. Os
              tutores chegam até você.
            </p>
            <ul className="mt-6 space-y-3 text-sm font-semibold text-cream/90">
              {[
                "Você define o preço por noite, diária, passeio ou sessão",
                "Recebe tutores que combinam com a sua rotina",
                "Publicar leva menos de dois minutos",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sun text-ink">
                    <LuCheck size={12} strokeWidth={3} aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={openHost}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-cream px-7 py-3.5 text-sm font-extrabold text-ink transition hover:-translate-y-0.5 hover:bg-white"
              >
                Publicar meu espaço
                <LuArrowRight size={17} aria-hidden="true" />
              </button>
              <Link
                href="/servicos/treino"
                className="inline-flex items-center justify-center rounded-full border border-cream/25 px-6 py-3.5 text-sm font-extrabold text-cream transition hover:bg-cream/10"
              >
                Ver serviços
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] bg-cream p-6 text-ink shadow-[0_24px_60px_rgba(0,0,0,0.25)] sm:p-7">
            <div className="flex items-center gap-2">
              <LuHandCoins size={18} className="text-coral" aria-hidden="true" />
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
                Calculadora de ganhos
              </p>
            </div>
            <p className="mt-3 font-display text-[44px] font-semibold leading-none tracking-[-0.03em] text-ink">
              {brl(net)}
            </p>
            <p className="mt-1 text-sm text-muted">
              por mês, na estimativa da demonstração
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <div className="flex items-center justify-between text-sm font-extrabold text-ink">
                  <label htmlFor="calc-price">Preço por serviço</label>
                  <span>{brl(price)}</span>
                </div>
                <input
                  id="calc-price"
                  type="range"
                  min={40}
                  max={350}
                  step={10}
                  value={price}
                  onChange={(event) => setPrice(Number(event.target.value))}
                  className="mt-2 w-full accent-[#c9472f]"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-sm font-extrabold text-ink">
                  <label htmlFor="calc-bookings">Reservas por mês</label>
                  <span>{bookings}</span>
                </div>
                <input
                  id="calc-bookings"
                  type="range"
                  min={1}
                  max={20}
                  step={1}
                  value={bookings}
                  onChange={(event) =>
                    setBookings(Number(event.target.value))
                  }
                  className="mt-2 w-full accent-[#c9472f]"
                />
              </div>
            </div>

            <dl className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Total cobrado dos tutores</dt>
                <dd className="font-bold text-ink">{brl(gross)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Taxa do HospedaPet (10%)</dt>
                <dd className="font-bold text-ink">− {brl(gross - net)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-line pt-2 text-base">
                <dt className="font-extrabold text-ink">Você recebe</dt>
                <dd className="font-extrabold text-ink">{brl(net)}</dd>
              </div>
            </dl>
            <p className="mt-3 text-[11px] leading-relaxed text-muted">
              Estimativa simulada. Os valores variam conforme o serviço, a
              cidade e a sua disponibilidade.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-14">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
          Como funciona
        </p>
        <h2 className="mt-2 font-display text-[34px] font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-[42px]">
          Do primeiro anúncio ao primeiro pet
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="rounded-3xl border border-line bg-white p-6"
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-coral-soft text-coral-dark">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="font-display text-[30px] font-light italic leading-none text-ink/15">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-[17px] font-extrabold leading-snug text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {step.text}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-14">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
              O que você pode oferecer
            </p>
            <h2 className="mt-2 font-display text-[34px] font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-[42px]">
              Seis jeitos de cuidar
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted sm:text-right">
            Comece por um serviço e amplie conforme a sua rotina permitir.
          </p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_IDS.map((id) => {
            const meta = SERVICE_META[id];
            const Icon = meta.icon;
            return (
              <div
                key={id}
                className="rounded-3xl border border-line bg-cream p-6"
              >
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-coral-dark shadow-sm">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-[23px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                  {meta.label}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {SERVICE_PAGES[id].intro}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-14 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-[2rem] border border-line bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-sage text-moss">
              <LuShieldCheck size={18} aria-hidden="true" />
            </span>
            <h2 className="font-display text-[28px] font-semibold tracking-[-0.02em] text-ink">
              Por que ser anfitrião no HospedaPet
            </h2>
          </div>
          <ul className="mt-5 space-y-3.5 text-sm font-semibold text-ink">
            {[
              "Perfil com serviços, preços, avaliações e selo de verificação",
              "Mensagens diretas com os tutores antes de aceitar",
              "Meet & Greet gratuito para conhecer o pet e o tutor",
              "Calendário com datas ocupadas bloqueadas automaticamente",
              "Garantia HospedaPet e suporte 24/7 para mais tranquilidade",
              "Publicação gratuita e sem burocracia",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage text-moss">
                  <LuCheck size={12} strokeWidth={3} aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={openHost}
            className="mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark"
          >
            Publicar meu espaço
            <LuArrowRight size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="rounded-[2rem] border border-line bg-cream p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-sun/35 text-ink">
              <LuStar size={18} aria-hidden="true" />
            </span>
            <h2 className="font-display text-[28px] font-semibold tracking-[-0.02em] text-ink">
              Dúvidas de quem está começando
            </h2>
          </div>
          <div className="mt-5 space-y-3">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-line bg-white px-4 py-3.5"
              >
                <summary className="cursor-pointer list-none text-sm font-extrabold text-ink marker:hidden">
                  <span className="flex items-center justify-between gap-4">
                    {item.question}
                    <span className="text-lg leading-none text-coral transition group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
          <Link
            href="/ajuda"
            className="mt-5 inline-flex items-center gap-3 text-sm font-bold text-muted transition hover:text-ink"
          >
            <LuCalendarDays size={15} aria-hidden="true" />
            Ver a central de ajuda
          </Link>
        </div>
      </section>
    </div>
  );
};

export default BecomeSitterClient;
