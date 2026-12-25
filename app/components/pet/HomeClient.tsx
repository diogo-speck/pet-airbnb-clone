"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  LuArrowRight,
  LuBadgeCheck,
  LuCalendarDays,
  LuCamera,
  LuCheck,
  LuHandCoins,
  LuHeartHandshake,
  LuLifeBuoy,
  LuLocateFixed,
  LuPawPrint,
  LuSearch,
  LuShieldCheck,
  LuSparkles,
  LuX,
} from "react-icons/lu";

import { useHostModal } from "@/app/hooks/usePetUI";
import { useDemo } from "./DemoProvider";
import {
  CATEGORIES,
  DESTINATIONS,
  SERVICE_IDS,
  SERVICE_META,
  SERVICE_PAGES,
  SPECIALTY_META,
  TESTIMONIALS,
  filterListings,
  sortListings,
  type ListingSort,
  type CategoryKey,
  type ServiceId,
} from "./data";
import {
  distanceKm,
  isValidCoordinates,
  type Coordinates,
} from "@/lib/geo";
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
  casa: "Cuidado na sua casa",
  treino: "Treinamento positivo",
  quintal: "Casas com quintal",
  gatos: "Lugares só para gatos",
  grandes: "Espaços para cães grandes",
  filhotes: "Anfitriões que aceitam filhotes",
  idosos: "Anfitriões que cuidam de idosos",
  medicacao: "Anfitriões que aplicam medicação",
  senior: "Tocas Sênior para pets especiais",
  exoticos: "Territórios para pets exóticos",
  exclusivo: "Santuários 1x1, só para o seu pet",
};

const FAQ_ITEMS = [
  {
    question: "O que é o HospedaPet?",
    answer:
      "O HospedaPet é um lugar para encontrar e reservar cuidado local para cães e gatos: hospedagem, creche, passeio, visitas em casa, cuidado na casa do tutor e treinamento. Você busca por serviço, cidade e datas, conversa com o anfitrião e reserva pelo próprio site.",
  },
  {
    question: "Como funcionam as reservas?",
    answer:
      "Escolha o serviço e as datas na página do anfitrião, veja o valor com a taxa de serviço e confirme. Nesta demonstração o pagamento é simulado e a reserva fica salva na sua conta.",
  },
  {
    question: "O que são os Selos de Especialidade?",
    answer:
      "São selos que mostram o que o anfitrião sabe cuidar além do básico: Toca Sênior (pets idosos, insulina e medicação em horário rígido), Território Exótico (aves, roedores e répteis), Santuário 1x1 (nenhum outro animal na casa) e Selo Vet (estudante ou técnico de veterinária).",
  },
  {
    question: "O que é o Santuário 1x1?",
    answer:
      "É a modalidade em que o anfitrião recebe só o seu pet naquelas datas. A agenda fica travada para outros animais e o termo de exclusividade aparece na reserva. Ideal para pets reativos, medrosos ou que não dividem espaço.",
  },
  {
    question: "O que é um Meet & Greet?",
    answer:
      "É um encontro em pessoa e sem custo entre você, seu pet e o anfitrião antes da reserva. Serve para ver se o ambiente, a rotina e o jeito de cuidar combinam com o seu pet. Você agenda direto na página do anfitrião.",
  },
  {
    question: "Como o HospedaPet ajuda a manter tudo seguro?",
    answer:
      "Os anfitriões passam por verificação de antecedentes, cada reserva tem a Garantia HospedaPet e suporte 24 horas, e as avaliações vêm de tutores que reservaram pelo site.",
  },
  {
    question: "Como me tornar anfitrião?",
    answer:
      "Você define o serviço, o preço, a capacidade e o tipo de pet que recebe. A publicação leva menos de dois minutos e você pode começar pela página Quero ser anfitrião.",
  },
];

const STEPS = [
  {
    icon: LuSearch,
    title: "Busque cuidado local",
    text: "Escolha o serviço, a cidade e as datas. Veja anfitriões com fotos, avaliações verificadas e preços claros.",
  },
  {
    icon: LuHeartHandshake,
    title: "Conheça em pessoa",
    text: "Agende um Meet & Greet gratuito e descubra se o ambiente e o jeito de cuidar combinam com o seu pet.",
  },
  {
    icon: LuCalendarDays,
    title: "Reserve e pague",
    text: "Escolha o serviço e as datas, veja o total com a taxa e confirme. Nesta demonstração o pagamento é simulado.",
  },
  {
    icon: LuCamera,
    title: "Acompanhe de longe",
    text: "Mande mensagens pelo HospedaPet e combine atualizações diárias com fotos para viajar tranquilo.",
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
  const { allListings, blocks, ready } = useDemo();
  const openHost = useHostModal((state) => state.onOpen);
  const [sort, setSort] = useState<ListingSort>("recommended");
  const [userCoords, setUserCoords] = useState<Coordinates | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [heroService, setHeroService] = useState<ServiceId | "todos">(
    SERVICE_IDS.includes(cat as ServiceId) ? (cat as ServiceId) : "todos",
  );
  const [heroCity, setHeroCity] = useState(q);

  const submitHeroSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();

    if (heroService !== "todos") {
      params.set("cat", heroService);
    }
    if (heroCity.trim()) {
      params.set("q", heroCity.trim());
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

  const startDate = parseDateValue(start);
  const endDate = parseDateValue(end);
  const hasDates = Boolean(startDate && endDate && endDate >= startDate);

  const distances = useMemo(() => {
    if (!userCoords) return undefined;
    const map = new Map<string, number>();
    for (const listing of allListings) {
      if (isValidCoordinates(listing)) {
        map.set(listing.id, distanceKm(userCoords, listing));
      }
    }
    return map;
  }, [allListings, userCoords]);

  const locateMe = () => {
    if (!("geolocation" in navigator)) {
      setLocationError(
        "Este aparelho não compartilhou a localização. A busca segue como estava.",
      );
      return;
    }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setSort("distance");
        setLocating(false);
        document
          .getElementById("resultados")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      },
      () => {
        setLocating(false);
        setLocationError(
          "Sem permissão de localização por aqui — tudo bem, a busca segue como estava.",
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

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

    return sortListings(filtered, sort, distances);
  }, [allListings, blocks, cat, distances, hasDates, pets, q, sort, startDate, endDate]);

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
  const countLabel = !ready
    ? "Farejando lugares..."
    : `${results.length} ${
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

            <form
              onSubmit={submitHeroSearch}
              className="mt-7 flex flex-col gap-2 rounded-[26px] border border-line bg-white p-2.5 shadow-[0_18px_44px_rgba(34,48,42,0.10)] sm:flex-row sm:items-center"
            >
              <label className="flex-1 rounded-2xl px-3 py-2 transition focus-within:bg-sand/50 sm:px-4">
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                  Serviço
                </span>
                <select
                  aria-label="Escolher serviço"
                  value={heroService}
                  onChange={(event) =>
                    setHeroService(event.target.value as ServiceId | "todos")
                  }
                  className="mt-0.5 w-full cursor-pointer bg-transparent text-sm font-extrabold text-ink outline-none"
                >
                  <option value="todos">Todos os serviços</option>
                  {SERVICE_IDS.map((id) => (
                    <option key={id} value={id}>
                      {SERVICE_META[id].label}
                    </option>
                  ))}
                </select>
              </label>
              <span className="hidden h-8 w-px bg-line sm:block" aria-hidden="true" />
              <label className="flex-1 rounded-2xl px-3 py-2 transition focus-within:bg-sand/50 sm:px-4">
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                  Onde
                </span>
                <input
                  aria-label="Cidade ou bairro"
                  list="hero-cities"
                  value={heroCity}
                  onChange={(event) => setHeroCity(event.target.value)}
                  placeholder="Cidade ou bairro"
                  className="mt-0.5 w-full bg-transparent text-sm font-extrabold text-ink outline-none placeholder:font-semibold placeholder:text-muted/70"
                />
                <datalist id="hero-cities">
                  {DESTINATIONS.map((item) => (
                    <option key={item.city} value={item.city} />
                  ))}
                </datalist>
              </label>
              <button
                type="submit"
                className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl bg-coral px-6 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(201,71,47,0.28)] transition hover:bg-coral-dark sm:rounded-full"
              >
                <LuSearch size={17} strokeWidth={2.6} aria-hidden="true" />
                Farejar anfitriões
              </button>
            </form>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={scrollToResults}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/15 bg-white/70 px-6 py-3 text-sm font-extrabold text-ink transition hover:border-ink/35 hover:bg-white"
              >
                Explorar todas as tocas
                <LuArrowRight size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={openHost}
                className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-extrabold text-coral-dark transition hover:bg-coral-soft"
              >
                <LuHandCoins size={16} aria-hidden="true" />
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
                      <LuPawPrint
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
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto sm:gap-3">
            {CATEGORIES.map((item) => {
              const Icon = item.icon;
              const selected = cat === item.key;

              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleCategory(item.key)}
                  className={`relative flex min-w-[104px] shrink-0 flex-col items-center gap-1.5 px-4 pb-3.5 pt-4 sm:min-w-[112px] sm:flex-1 text-[12px] font-extrabold transition sm:text-[13px] ${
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

      {/* SERVICES */}
      <section className="px-5 py-16 sm:px-8 md:py-20 lg:px-10">
        <div className="mx-auto w-full max-w-[1160px]">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
                Conheça os serviços do HospedaPet
              </p>
              <h2 className="mt-2 max-w-[620px] font-display text-[36px] font-semibold leading-[1.02] tracking-[-0.025em] text-ink sm:text-[44px]">
                O cuidado certo,
                <br />
                <em className="font-light text-coral">na hora certa.</em>
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted lg:text-right">
              Seis jeitos de cuidar do seu cão ou gato, com anfitriões que
              oferecem mais de um serviço e preço claro para cada um deles.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_IDS.map((id) => {
              const meta = SERVICE_META[id];
              const Icon = meta.icon;
              const page = SERVICE_PAGES[id];

              return (
                <Link
                  key={id}
                  href={`/servicos/${id}`}
                  className="group flex flex-col rounded-3xl border border-line bg-white p-6 shadow-[0_8px_28px_rgba(34,48,42,0.05)] transition hover:-translate-y-0.5 hover:border-coral/40 hover:shadow-[0_16px_36px_rgba(34,48,42,0.10)]"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-coral-soft text-coral-dark transition group-hover:bg-coral group-hover:text-white">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-[23px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                    {meta.label}
                  </h3>
                  <p className="mt-1 text-xs font-extrabold uppercase tracking-[0.1em] text-moss">
                    {page.headline}
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
                    {page.intro}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-coral-dark">
                    Explorar {meta.label.toLowerCase()}
                    <LuArrowRight size={15} aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* NICHE MODULES */}
      <section className="border-y border-line bg-sage/40 px-5 py-16 sm:px-8 md:py-20 lg:px-10">
        <div className="mx-auto w-full max-w-[1160px]">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
                Feito para quem o mercado esqueceu
              </p>
              <h2 className="mt-2 max-w-[680px] font-display text-[36px] font-semibold leading-[1.02] tracking-[-0.025em] text-ink sm:text-[44px]">
                Três jeitos de cuidar
                <br />
                <em className="font-light text-coral">que quase ninguém oferece.</em>
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted lg:text-right">
              Selos de Especialidade mostram, antes da reserva, quem entende de
              pet idoso, de bicho exótico e de quem precisa ficar sozinho.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {(
              [
                {
                  id: "senior" as const,
                  title: "Toca Sênior",
                  text: "Casa térrea, piso antiderrapante, rampas, luz noturna e insulina com registro de horário. Para pets idosos, cegos, surdos ou com mobilidade reduzida.",
                  cta: "Encontrar Toca Sênior",
                },
                {
                  id: "exoticos" as const,
                  title: "Território Exótico",
                  text: "Aves, roedores e répteis com ambiente separado, tomada junto ao terrário, controle de temperatura e umidade e aceite para alimento vivo.",
                  cta: "Explorar Território Exótico",
                },
                {
                  id: "exclusivo" as const,
                  title: "Santuário 1x1",
                  text: "Zero outros pets: a agenda trava só para o seu. Muro alto, ambiente silencioso e passeios em horários alternativos para cães reativos e medrosos.",
                  cta: "Ver Santuários 1x1",
                },
              ]
            ).map((item) => {
              const meta = SPECIALTY_META[item.id];
              const Icon = meta.icon;

              return (
                <article
                  key={item.id}
                  className="flex flex-col rounded-3xl border border-line bg-white p-6 shadow-[0_8px_28px_rgba(34,48,42,0.05)]"
                >
                  <span className={`grid h-11 w-11 place-items-center rounded-2xl ${meta.tone}`}>
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-[25px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                    {item.text}
                  </p>
                  <Link
                    href={`/?cat=${item.id}#resultados`}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-coral-dark underline-offset-4 hover:underline"
                  >
                    {item.cta}
                    <LuArrowRight size={15} aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>

          <p className="mt-6 inline-flex items-start gap-2 rounded-2xl bg-white/80 px-4 py-3 text-xs font-bold leading-relaxed text-moss-dark">
            <LuSparkles size={15} className="mt-0.5 shrink-0 text-coral" aria-hidden="true" />
            Pulo do gato: use os filtros Toca Sênior, Exóticos e Santuário 1x1
            na busca para ver só os anfitriões com o selo certo.
          </p>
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
              <button
                type="button"
                onClick={locateMe}
                disabled={locating}
                aria-pressed={Boolean(userCoords)}
                className={`inline-flex h-11 items-center gap-2 rounded-full border px-4 text-xs font-extrabold shadow-sm transition disabled:opacity-60 ${
                  userCoords
                    ? "border-moss bg-sage text-moss-dark"
                    : "border-line bg-white text-ink hover:border-ink/30"
                }`}
              >
                <LuLocateFixed size={15} aria-hidden="true" />
                {locating
                  ? "Localizando…"
                  : userCoords
                    ? "Perto de mim ✓"
                    : "Perto de mim"}
              </button>
              <label className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-xs font-bold text-muted shadow-sm">
                Ordenar
                <select
                  aria-label="Ordenar resultados"
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value as ListingSort)
                  }
                  className="cursor-pointer bg-transparent text-xs font-extrabold text-ink outline-none"
                >
                  <option value="recommended">Recomendados</option>
                  <option value="rating">Melhor avaliados</option>
                  <option value="price">Menor preço</option>
                  {userCoords && (
                    <option value="distance">Mais perto de mim</option>
                  )}
                </select>
              </label>
            </div>
          </div>

          {locationError && (
            <p className="mt-4 rounded-2xl bg-sun/25 px-4 py-3 text-xs font-bold text-ink">
              {locationError}
            </p>
          )}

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

          {!ready ? (
            <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-label="Carregando lugares">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="animate-pulse">
                  <div className="aspect-[4/3] rounded-[24px] bg-sand/70" />
                  <div className="mt-3 h-4 w-3/4 rounded-full bg-sand/70" />
                  <div className="mt-2 h-4 w-1/2 rounded-full bg-sand/70" />
                </div>
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {results.map((listing) => (
                <ListingCard
                  key={listing.id}
                  data={listing}
                  distanceKm={distances?.get(listing.id)}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-[2rem] border border-line bg-white px-6 py-14 text-center sm:px-10">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-coral-soft text-coral-dark">
                <LuPawPrint size={28} aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-3xl font-semibold tracking-[-0.02em] text-ink">
                Farejamos tudo por aqui
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                Não achamos nenhuma toca livre com esses filtros. Tente outras
                datas, outra cidade ou remova um filtro. Às vezes o pet só
                precisa de um quintal diferente.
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
              Por isso o HospedaPet mostra quem cuida, como cuida e o que ele vai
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
              "Reserva salva na sua conta",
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

      {/* TRUST */}
      <section className="border-y border-line bg-sage/60 py-16 md:py-20">
        <div className="mx-auto grid w-full max-w-[1160px] gap-10 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-10">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
              Reserve com tranquilidade
            </p>
            <h2 className="mt-2 font-display text-[36px] font-semibold leading-[1.02] tracking-[-0.025em] text-ink sm:text-[44px]">
              Cuidado com
              <br />
              <em className="font-light text-coral">garantia.</em>
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
              Antes de reservar, você vê quem cuida, como cuida e quantas
              pessoas já confiaram. Depois, a gente continua por perto.
            </p>
            <Link
              href="/seguranca"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-coral-dark underline-offset-4 transition hover:underline"
            >
              Conheça a segurança do HospedaPet
              <LuArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: LuBadgeCheck,
                title: "Anfitriões verificados",
                text: "Verificação de antecedentes básica ou avançada e avaliações de tutores que reservaram pelo site.",
              },
              {
                icon: LuShieldCheck,
                title: "Garantia HospedaPet",
                text: "Reembolso de até R$ 25.000 para gastos veterinários elegíveis em reservas pelo HospedaPet.",
              },
              {
                icon: LuLifeBuoy,
                title: "Suporte 24/7",
                text: "Time de apoio disponível todos os dias, antes, durante e depois da reserva.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-line bg-white p-5"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-moss text-sun">
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-[15px] font-extrabold leading-snug text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {item.text}
                  </p>
                </div>
              );
            })}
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
                    href="/seja-anfitriao"
                    className="inline-flex items-center justify-center rounded-full border border-cream/25 px-6 py-3.5 text-sm font-extrabold text-cream transition hover:bg-cream/10"
                  >
                    Ver ganhos e como funciona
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
                    <LuPawPrint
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

      {/* FAQ */}
      <section className="border-t border-line bg-white py-16 md:py-20">
        <div className="mx-auto grid w-full max-w-[1160px] gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-10">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
              Dúvidas frequentes
            </p>
            <h2 className="mt-2 font-display text-[36px] font-semibold leading-[1.02] tracking-[-0.025em] text-ink sm:text-[44px]">
              Tudo o que você
              <br />
              <em className="font-light text-coral">quer saber.</em>
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Ainda com dúvida? Veja a página de ajuda com todas as respostas.
            </p>
            <Link
              href="/ajuda"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-coral-dark underline-offset-4 transition hover:underline"
            >
              Central de ajuda
              <LuArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-line bg-cream px-5 py-4"
              >
                <summary className="cursor-pointer list-none text-[15px] font-extrabold text-ink marker:hidden">
                  <span className="flex items-center justify-between gap-4">
                    {item.question}
                    <span className="text-xl leading-none text-coral transition group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default HomeClient;
