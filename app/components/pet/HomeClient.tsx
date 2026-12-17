"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  LuArrowRight,
  LuCalendarDays,
  LuCamera,
  LuCheck,
  LuHeartHandshake,
  LuPawPrint,
  LuShieldCheck,
  LuSparkles,
  LuStar,
  LuX,
} from "react-icons/lu";

import { useHostModal } from "@/app/hooks/usePetUI";
import { useDemo } from "./DemoProvider";
import {
  CATEGORIES,
  TESTIMONIALS,
  filterListings,
  sortListings,
  type CategoryKey,
} from "./data";
import { formatRangeShort, parseDateValue } from "./format";
import ListingCard from "./ListingCard";

export interface HomeFilterProps {
  q: string;
  cat: CategoryKey;
  start?: string;
  end?: string;
  pets?: number;
}

const CATEGORY_HEADING: Record<CategoryKey, string> = {
  todos: "Lugares que viram casa",
  hospedagem: "Hospedagens com cara de casa",
  creche: "Creches com dia de brincadeira",
  passeio: "Passeios que fazem bem",
  visita: "Visitas em casa com carinho",
  quintal: "Casas com quintal",
  gatos: "Lugares só para gatos",
  grandes: "Espaços para cães grandes",
};

const STEPS = [
  {
    icon: LuPawPrint,
    title: "Conte sobre seu pet",
    text: "Espécie, porte, rotina e manias. A gente mostra só lugares que combinam com ele.",
  },
  {
    icon: LuHeartHandshake,
    title: "Escolha quem combina",
    text: "Fotos reais, avaliações de outros tutores e o jeito de cuidar de cada anfitrião.",
  },
  {
    icon: LuCalendarDays,
    title: "Reserve em poucos toques",
    text: "Escolha as datas, veja o valor com a taxa e confirme. Sem cadastro chato.",
  },
  {
    icon: LuCamera,
    title: "Acompanhe de longe",
    text: "Combine atualizações diárias com fotos e recadinhos para viajar tranquilo.",
  },
];

const TONE_STYLES: Record<string, string> = {
  coral: "bg-coral-soft text-coral-dark",
  sage: "bg-sage text-moss",
  sun: "bg-sun/35 text-ink",
};

const HomeClient: React.FC<HomeFilterProps> = ({
  q,
  cat,
  start,
  end,
  pets,
}) => {
  const router = useRouter();
  const { allListings, blocks } = useDemo();
  const openHost = useHostModal((state) => state.onOpen);
  const [sort, setSort] = useState<"recommended" | "price" | "rating">(
    "recommended",
  );

  const startDate = parseDateValue(start);
  const endDate = parseDateValue(end);
  const hasDates = Boolean(startDate && endDate && endDate >= startDate);

  const results = useMemo(() => {
    const filtered = filterListings(
      allListings,
      {
        q: q.trim() || undefined,
        cat,
        pets,
        start: hasDates ? startDate : undefined,
        end: hasDates ? endDate : undefined,
      },
      blocks,
    );

    return sortListings(filtered, sort);
  }, [allListings, blocks, cat, hasDates, pets, q, sort, startDate, endDate]);

  const pushFilters = (next: HomeFilterProps) => {
    const params = new URLSearchParams();

    if (next.q.trim()) {
      params.set("q", next.q.trim());
    }
    if (next.cat !== "todos") {
      params.set("cat", next.cat);
    }
    if (next.start && next.end) {
      params.set("start", next.start);
      params.set("end", next.end);
    }
    if (next.pets && next.pets >= 1) {
      params.set("pets", String(next.pets));
    }

    const query = params.toString();
    router.push(query ? `/?${query}#resultados` : "/#resultados", {
      scroll: false,
    });

    window.requestAnimationFrame(() => {
      document
        .getElementById("resultados")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const current: HomeFilterProps = { q, cat, start, end, pets };

  const toggleCategory = (key: CategoryKey) => {
    pushFilters({ ...current, cat: key === cat ? "todos" : key });
  };

  const clearAll = () => {
    setSort("recommended");
    pushFilters({ q: "", cat: "todos" });
  };

  const scrollToResults = () => {
    document
      .getElementById("resultados")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const heading = `${CATEGORY_HEADING[cat]}${q ? ` em ${q}` : ""}`;
  const countLabel = `${results.length} ${
    results.length === 1 ? "lugar encontrado" : "lugares encontrados"
  }`;
  const subtitleParts = [
    countLabel,
    hasDates ? formatRangeShort(startDate, endDate) : null,
    pets && pets > 1 ? `${pets} pets` : null,
  ].filter(Boolean);

  const hasExtraFilters = Boolean(q || pets || hasDates);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-28 top-8 h-72 w-72 rounded-full bg-sun/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-40 h-80 w-80 rounded-full bg-coral/10 blur-3xl"
        />

        <div className="relative mx-auto grid w-full max-w-[1240px] items-center gap-14 px-5 pb-16 pt-10 sm:px-8 sm:pb-20 sm:pt-14 lg:grid-cols-[1.03fr_0.97fr] lg:gap-10 lg:px-10 lg:pb-24 lg:pt-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-sm">
              <LuSparkles size={14} className="text-coral" aria-hidden="true" />
              Hospedagem pet feita por quem entende de bicho
            </span>

            <h1 className="mt-6 font-display text-[46px] font-semibold leading-[0.98] tracking-[-0.035em] text-ink sm:text-[60px] lg:text-[66px] xl:text-[76px]">
              Seu pet em
              <br />
              <span className="relative inline-block italic font-light text-coral">
                boas patas.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 320 18"
                  className="absolute -bottom-2 left-0 h-4 w-full text-sun"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M4 12C68 4 146 3 210 8c38 3 72 5 106 1"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-7 max-w-[500px] text-base leading-relaxed text-muted sm:text-lg">
              Hospedagem, creche e cuidado em casas de anfitriões verificados.
              Você viaja leve — e seu melhor amigo fica em casa.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={scrollToResults}
                className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-coral px-7 py-3.5 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(201,71,47,0.28)] transition hover:-translate-y-0.5 hover:bg-coral-dark"
              >
                Encontrar hospedagem
                <LuArrowRight size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={openHost}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/15 bg-white/70 px-7 py-3.5 text-sm font-extrabold text-ink transition hover:border-ink/35 hover:bg-white"
              >
                Quero ser anfitrião
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
              <div className="flex -space-x-2.5">
                {["marina", "rafael", "camila"].map((name) => (
                  <span
                    key={name}
                    className="relative block h-10 w-10 overflow-hidden rounded-full ring-[3px] ring-cream"
                  >
                    <Image
                      src={`/images/avatars/${name}.jpg`}
                      alt=""
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </span>
                ))}
                <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-[11px] font-extrabold text-cream ring-[3px] ring-cream">
                  +2k
                </span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="flex items-center gap-0.5 text-[#d69417]">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <LuStar
                        key={index}
                        size={14}
                        fill="currentColor"
                        strokeWidth={0}
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                  <span className="text-sm font-extrabold text-ink">4,97</span>
                </div>
                <p className="text-xs text-muted">
                  Mais de 2 mil pets já dormiram bem longe de casa.
                </p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[560px] pb-6 lg:max-w-none lg:pb-4">
            <div
              aria-hidden="true"
              className="absolute -right-4 -top-5 h-24 w-24 rounded-full bg-sun sm:-right-6 sm:h-28 sm:w-28"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-1 -left-4 h-20 w-20 rounded-[1.5rem] bg-coral/15 sm:-left-6"
            />

            <div className="relative aspect-[4/3] overflow-hidden rounded-[2.25rem] bg-sand shadow-[0_32px_70px_rgba(34,48,42,0.20)]">
              <Image
                src="/images/pet/hero.jpg"
                alt="Mulher sentada no chão de uma sala aconchegante com um golden retriever e um gato laranja"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
            </div>

            <div className="absolute right-2 top-4 flex items-center gap-2.5 rounded-2xl bg-white/95 px-3.5 py-2.5 shadow-[0_14px_34px_rgba(34,48,42,0.16)] backdrop-blur sm:-right-3 sm:top-6">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-moss text-white">
                <LuShieldCheck size={17} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-xs font-extrabold text-ink">
                  Anfitriã verificada
                </span>
                <span className="block text-[11px] text-muted">
                  Identidade e casa conferidas
                </span>
              </span>
            </div>

            <div className="absolute -bottom-1 left-2 flex w-[270px] max-w-[86%] items-center gap-3 rounded-2xl bg-white p-3 pr-4 shadow-[0_20px_46px_rgba(34,48,42,0.20)] sm:-left-5">
              <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                <Image
                  src="/images/avatars/marina.jpg"
                  alt=""
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-moss">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-moss/50" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-moss" />
                  </span>
                  Atualização agora
                </span>
                <span className="mt-0.5 block truncate text-sm font-extrabold text-ink">
                  Luna está em casa
                </span>
                <span className="block truncate text-[11px] text-muted">
                  Marina acabou de enviar uma foto
                </span>
              </span>
            </div>

            <div className="absolute -right-1 bottom-8 hidden rotate-3 rounded-2xl bg-ink px-4 py-3 text-cream shadow-[0_16px_36px_rgba(34,48,42,0.28)] sm:block lg:-right-4">
              <p className="font-display text-[28px] font-semibold leading-none text-sun">
                4,97
              </p>
              <p className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-cream/70">
                nota dos tutores
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY STRIP */}
      <section
        aria-label="Categorias de cuidado"
        className="border-y border-line bg-white/75"
      >
        <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10">
          <div className="no-scrollbar flex items-center gap-0.5 overflow-x-auto">
            {CATEGORIES.map((item) => {
              const Icon = item.icon;
              const selected = cat === item.key;

              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleCategory(item.key)}
                  className={`relative flex min-w-[88px] flex-1 shrink-0 flex-col items-center gap-1.5 px-3 pb-3.5 pt-4 text-[12px] font-extrabold transition sm:text-[13px] ${
                    selected
                      ? "text-coral-dark"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  <Icon
                    size={22}
                    strokeWidth={selected ? 2.3 : 1.9}
                    aria-hidden="true"
                  />
                  <span className="whitespace-nowrap">{item.label}</span>
                  <span
                    className={`absolute inset-x-4 bottom-0 h-[3px] rounded-full transition ${
                      selected ? "bg-coral" : "bg-transparent"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* RESULTS */}
      <section
        id="resultados"
        className="scroll-mt-24 px-5 pb-16 pt-10 sm:px-8 md:pb-20 md:pt-12 lg:px-10"
      >
        <div className="mx-auto w-full max-w-[1160px]">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
                {hasExtraFilters || cat !== "todos"
                  ? "Sua seleção"
                  : "Escolhidos a dedo"}
              </p>
              <h2 className="mt-2 max-w-[720px] font-display text-[34px] font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-[42px]">
                {heading}
              </h2>
              <p className="mt-2 text-sm font-medium text-muted">
                {subtitleParts.join(" · ")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {hasExtraFilters && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-xs font-extrabold text-coral-dark underline-offset-4 transition hover:underline"
                >
                  Limpar filtros
                </button>
              )}
              <label className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-xs font-bold text-muted shadow-sm">
                Ordenar
                <select
                  aria-label="Ordenar resultados"
                  value={sort}
                  onChange={(event) =>
                    setSort(
                      event.target.value as "recommended" | "price" | "rating",
                    )
                  }
                  className="cursor-pointer bg-transparent text-xs font-extrabold text-ink outline-none"
                >
                  <option value="recommended">Recomendados</option>
                  <option value="rating">Melhor avaliados</option>
                  <option value="price">Menor preço</option>
                </select>
              </label>
            </div>
          </div>

          {hasExtraFilters && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {q && (
                <button
                  type="button"
                  onClick={() => pushFilters({ ...current, q: "" })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-xs font-extrabold text-ink shadow-sm transition hover:border-ink/30"
                >
                  {q}
                  <LuX size={13} aria-hidden="true" />
                </button>
              )}
              {hasDates && (
                <button
                  type="button"
                  onClick={() =>
                    pushFilters({ ...current, start: undefined, end: undefined })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-xs font-extrabold text-ink shadow-sm transition hover:border-ink/30"
                >
                  <LuCalendarDays size={13} aria-hidden="true" />
                  {formatRangeShort(startDate, endDate)}
                  <LuX size={13} aria-hidden="true" />
                </button>
              )}
              {pets && (
                <button
                  type="button"
                  onClick={() => pushFilters({ ...current, pets: undefined })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-xs font-extrabold text-ink shadow-sm transition hover:border-ink/30"
                >
                  {pets} {pets === 1 ? "pet" : "pets"}
                  <LuX size={13} aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {results.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {results.map((listing) => (
                <ListingCard key={listing.id} data={listing} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-[2rem] border border-line bg-white px-6 py-14 text-center sm:px-10">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-coral-soft text-coral-dark">
                <LuPawPrint size={28} aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-3xl font-semibold tracking-[-0.02em] text-ink">
                Nenhum lugar com esses filtros
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                Tente outras datas, outra cidade ou remova um filtro. Às vezes o
                pet só precisa de um quintal diferente.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-6 inline-flex items-center justify-center rounded-full bg-coral px-6 py-3 text-sm font-extrabold text-white transition hover:bg-coral-dark"
              >
                Limpar filtros
              </button>
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="como-funciona"
        className="scroll-mt-24 border-y border-line bg-white py-16 md:py-20"
      >
        <div className="mx-auto w-full max-w-[1160px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
                Como funciona
              </p>
              <h2 className="mt-2 font-display text-[36px] font-semibold leading-[1.02] tracking-[-0.025em] text-ink sm:text-[46px]">
                Menos app,
                <br />
                mais <em className="font-light text-coral">colo.</em>
              </h2>
            </div>
            <p className="max-w-xl text-base leading-relaxed text-muted lg:justify-self-end">
              A gente sabe que deixar o pet é a parte mais difícil da viagem.
              Por isso o Colo mostra quem cuida, como cuida e o que ele vai
              encontrar — antes de você reservar.
            </p>
          </div>

          <div className="mt-11 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.title}
                  className="rounded-3xl border border-line/80 bg-cream p-6"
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

          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm font-extrabold text-ink">
            {[
              "Anfitriões conferidos um a um",
              "Valores claros, sem surpresa",
              "Reserva salva no seu navegador",
            ].map((item) => (
              <span key={item} className="inline-flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-sage text-moss">
                  <LuCheck size={12} strokeWidth={3} aria-hidden="true" />
                </span>
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* HOST CTA */}
      <section className="px-5 py-16 sm:px-8 md:py-20 lg:px-10">
        <div className="mx-auto w-full max-w-[1160px]">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-moss px-6 py-10 text-cream sm:px-10 lg:px-16 lg:py-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-sun/15 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="paw-dots pointer-events-none absolute bottom-0 left-0 h-40 w-1/2 opacity-25"
            />

            <div className="relative grid items-center gap-12 lg:grid-cols-[1.04fr_0.96fr]">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-cream/10 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-sun">
                  <LuPawPrint size={13} aria-hidden="true" />
                  Para quem tem espaço e coração
                </span>
                <h2 className="mt-5 font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.025em] sm:text-[48px]">
                  Tem um sofá livre?
                  <br />
                  <em className="font-light text-sun">Tem lugar pra ele.</em>
                </h2>
                <p className="mt-5 max-w-lg text-base leading-relaxed text-cream/80">
                  Abra a sua casa para quem precisa de cuidado e receba por isso.
                  Você define o preço, os dias e o tipo de pet que recebe.
                </p>

                <ul className="mt-6 space-y-3 text-sm font-semibold text-cream/90">
                  {[
                    "Você define o preço e a disponibilidade",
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
                    Quero ser anfitrião
                    <LuArrowRight size={17} aria-hidden="true" />
                  </button>
                  <Link
                    href="/#como-funciona"
                    className="inline-flex items-center justify-center rounded-full border border-cream/25 px-6 py-3.5 text-sm font-extrabold text-cream transition hover:bg-cream/10"
                  >
                    Ver como funciona
                  </Link>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-[460px]">
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rotate-[-4deg] rounded-[2.25rem] border border-cream/15"
                />
                <div className="relative aspect-[4/3] -rotate-1 overflow-hidden rounded-[2rem] bg-moss-dark shadow-[0_28px_60px_rgba(0,0,0,0.28)] transition duration-500 hover:rotate-0">
                  <Image
                    src="/images/pet/l10.jpg"
                    alt="Mulher ajoelhada fazendo carinho em um cão idoso na sala de casa"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                </div>
                <div className="absolute -bottom-4 right-4 rounded-2xl bg-white px-4 py-3 text-ink shadow-[0_16px_36px_rgba(0,0,0,0.25)]">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                    Novo espaço
                  </p>
                  <p className="font-display text-xl font-semibold leading-tight">
                    no ar em 2 min
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="px-5 pb-16 sm:px-8 md:pb-20 lg:px-10">
        <div className="mx-auto w-full max-w-[1160px]">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
                Histórias com rabo abanando
              </p>
              <h2 className="mt-2 font-display text-[36px] font-semibold leading-[1.02] tracking-[-0.025em] text-ink sm:text-[44px]">
                Quem deixou o coração
                <br />
                <em className="font-light text-coral">em casa.</em>
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted lg:text-right">
              Tutores de verdade, pets de verdade e aquela sensação boa de
              voltar da viagem com história para contar.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.name}
                className="flex flex-col rounded-3xl border border-line bg-white p-6 shadow-[0_8px_28px_rgba(34,48,42,0.05)]"
              >
                <div className="flex items-center gap-0.5 text-[#d69417]">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <LuStar
                      key={index}
                      size={15}
                      fill="currentColor"
                      strokeWidth={0}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-[15px] font-semibold leading-relaxed text-ink">
                  “{item.text}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-extrabold ${
                      TONE_STYLES[item.tone] ?? TONE_STYLES.coral
                    }`}
                  >
                    {item.name
                      .split(" ")
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join("")}
                  </span>
                  <span>
                    <span className="block text-sm font-extrabold text-ink">
                      {item.name}
                    </span>
                    <span className="block text-xs text-muted">
                      {item.city}
                    </span>
                    <span className="mt-0.5 block text-xs font-bold text-coral-dark">
                      {item.pet}
                    </span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default HomeClient;
