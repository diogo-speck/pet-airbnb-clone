"use client";

import Link from "next/link";
import {
  LuArrowRight,
  LuCheck,
  LuHeartHandshake,
  LuSearch,
  LuShieldCheck,
  LuCalendarDays,
} from "react-icons/lu";

import { useDemo } from "@/app/components/pet/DemoProvider";
import ListingCard from "@/app/components/pet/ListingCard";
import {
  SERVICE_IDS,
  SERVICE_META,
  SERVICE_PAGES,
  matchesCategory,
  sortListings,
  type ServiceId,
} from "@/app/components/pet/data";
import useScrollToTop from "@/app/hooks/useScrollToTop";

interface ServiceLandingProps {
  service: ServiceId;
}

const ServiceLanding: React.FC<ServiceLandingProps> = ({ service }) => {
  useScrollToTop();
  const { allListings } = useDemo();
  const meta = SERVICE_META[service];
  const Icon = meta.icon;
  const page = SERVICE_PAGES[service];
  const results = sortListings(
    allListings.filter((listing) => matchesCategory(listing, service)),
    "recommended",
  );

  const steps = [
    {
      icon: LuSearch,
      title: "Encontre um anfitrião",
      text: `Compare ${meta.label.toLowerCase()} por cidade, preço e avaliações verificadas de outros tutores.`,
    },
    {
      icon: LuHeartHandshake,
      title: "Conheça em pessoa",
      text: "Agende um Meet & Greet gratuito e converse por mensagem antes de decidir.",
    },
    {
      icon: LuCalendarDays,
      title: "Reserve pelo HospedaPet",
      text: "Escolha as datas, veja o valor com a taxa e confirme. A reserva fica salva no seu navegador.",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1160px] px-5 pb-6 pt-7 sm:px-8 md:pt-10 lg:px-10">
      <Link
        href="/#resultados"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-muted transition hover:text-ink"
      >
        <LuArrowRight size={15} className="rotate-180" aria-hidden="true" />
        Ver todos os lugares
      </Link>

      <section className="relative mt-5 overflow-hidden rounded-[2.5rem] bg-moss px-6 py-10 text-cream sm:px-10 lg:px-14 lg:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-sun/15 blur-2xl"
        />
        <div className="relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-cream/10 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-sun">
              <Icon size={14} aria-hidden="true" />
              Serviço do HospedaPet
            </span>
            <h1 className="mt-5 font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.025em] sm:text-[50px]">
              {page.headline}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-cream/80">
              {page.intro}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href={`/?cat=${service}#resultados`}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-cream px-7 py-3.5 text-sm font-extrabold text-ink transition hover:-translate-y-0.5 hover:bg-white"
              >
                Buscar {meta.label.toLowerCase()}
                <LuArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link
                href="/seja-anfitriao"
                className="inline-flex items-center justify-center rounded-full border border-cream/25 px-6 py-3.5 text-sm font-extrabold text-cream transition hover:bg-cream/10"
              >
                Oferecer este serviço
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] bg-cream/10 p-6 backdrop-blur-sm">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-sun">
              O que está incluído
            </p>
            <ul className="mt-4 space-y-3 text-sm font-semibold text-cream/90">
              {page.includes.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sun text-ink">
                    <LuCheck size={12} strokeWidth={3} aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mt-14">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
              Anfitriões para {meta.label.toLowerCase()}
            </p>
            <h2 className="mt-2 font-display text-[34px] font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-[42px]">
              {results.length}{" "}
              {results.length === 1
                ? "lugar encontrado"
                : "lugares encontrados"}
            </h2>
          </div>
          <Link
            href={`/?cat=${service}#resultados`}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-ink/15 bg-white px-5 py-3 text-sm font-extrabold text-ink transition hover:border-ink/35 sm:self-auto"
          >
            Ver todos com filtros
            <LuArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {results.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {results.map((listing) => (
              <ListingCard key={listing.id} data={listing} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-[2rem] border border-line bg-white px-6 py-14 text-center">
            <h3 className="font-display text-3xl font-semibold tracking-[-0.02em] text-ink">
              Ainda não há anfitriões neste serviço
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
              Que tal ser o primeiro? Publique seu espaço e ofereça{" "}
              {meta.label.toLowerCase()} na sua cidade.
            </p>
          </div>
        )}
      </section>

      <section className="mt-16 rounded-[2rem] border border-line bg-white px-6 py-8 sm:px-10">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
          Como funciona
        </p>
        <h2 className="mt-2 font-display text-[32px] font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-[38px]">
          Do primeiro clique ao cuidado
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => {
            const StepIcon = step.icon;
            return (
              <div
                key={step.title}
                className="rounded-3xl border border-line/80 bg-cream p-6"
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-coral-soft text-coral-dark">
                    <StepIcon size={20} aria-hidden="true" />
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
        <p className="mt-6 flex items-start gap-2 text-sm font-bold text-moss">
          <LuShieldCheck size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
          Todo anfitrião passa por verificação de antecedentes e toda reserva
          tem a Garantia HospedaPet.{" "}
          <Link href="/seguranca" className="underline underline-offset-2">
            Saiba mais
          </Link>
        </p>
      </section>

      <section className="mt-16">
        <h2 className="font-display text-[28px] font-semibold tracking-[-0.02em] text-ink">
          Outros serviços do HospedaPet
        </h2>
        <div className="mt-5 flex flex-wrap gap-2.5">
          {SERVICE_IDS.filter((id) => id !== service).map((id) => {
            const itemMeta = SERVICE_META[id];
            const ItemIcon = itemMeta.icon;

            return (
              <Link
                key={id}
                href={`/servicos/${id}`}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-extrabold text-ink transition hover:border-coral/50 hover:text-coral-dark"
              >
                <ItemIcon size={15} aria-hidden="true" />
                {itemMeta.label}
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default ServiceLanding;
