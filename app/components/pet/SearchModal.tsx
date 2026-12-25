"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Range } from "react-date-range";
import {
  LuArrowLeft,
  LuCheck,
  LuMapPin,
  LuMinus,
  LuPawPrint,
  LuPlus,
  LuSearch,
  LuX,
} from "react-icons/lu";

import { usePetSearch } from "@/app/hooks/usePetUI";
import {
  DESTINATIONS,
  SERVICE_IDS,
  SERVICE_META,
  type ServiceId,
} from "./data";
import {
  billableUnits,
  defaultRange,
  formatRangeShort,
  parseDateValue,
  toDateKey,
} from "./format";
import PetCalendar from "./PetCalendar";

const STEPS = ["Serviço", "Onde", "Quando", "Quem"] as const;
const LAST_STEP = STEPS.length - 1;

function isServiceId(value: string | null): value is ServiceId {
  return Boolean(value && (SERVICE_IDS as string[]).includes(value));
}

const SearchModal = () => {
  const isOpen = usePetSearch((state) => state.isOpen);

  if (!isOpen) {
    return null;
  }

  return <SearchDialog />;
};

const SearchDialog = () => {
  const router = useRouter();
  const params = useSearchParams();
  const close = usePetSearch((state) => state.close);
  const storeStep = usePetSearch((state) => state.step);
  const setStoreStep = usePetSearch((state) => state.setStep);

  const [step, setStep] = useState(() =>
    Math.min(LAST_STEP, Math.max(0, storeStep)),
  );
  const [service, setService] = useState<ServiceId | "todos">(() => {
    const current = params?.get("cat") ?? "";
    return isServiceId(current) ? current : "todos";
  });
  const [destination, setDestination] = useState(() => params?.get("q") ?? "");
  const [pets, setPets] = useState(() => {
    const value = Number(params?.get("pets") ?? 1);
    return Number.isFinite(value) ? Math.min(6, Math.max(1, value)) : 1;
  });

  const [initialDates] = useState(() => {
    const start = parseDateValue(params?.get("start"));
    const end = parseDateValue(params?.get("end"));
    return start && end && end >= start ? { start, end } : null;
  });

  const [range, setRange] = useState<Range>(() =>
    initialDates
      ? {
          startDate: initialDates.start,
          endDate: initialDates.end,
          key: "selection",
        }
      : defaultRange(),
  );
  const [datesTouched, setDatesTouched] = useState(Boolean(initialDates));

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [close]);

  const goTo = (next: number) => {
    setStep(next);
    setStoreStep(next);
  };

  const applySearch = () => {
    const query = new URLSearchParams();
    const previousCategory = params?.get("cat");

    if (service !== "todos") {
      query.set("cat", service);
    } else if (previousCategory && !isServiceId(previousCategory)) {
      query.set("cat", previousCategory);
    }

    if (destination.trim()) {
      query.set("q", destination.trim());
    }

    if (datesTouched && range.startDate && range.endDate) {
      query.set("start", toDateKey(range.startDate));
      query.set("end", toDateKey(range.endDate));
    }

    query.set("pets", String(pets));

    close();
    router.push(`/?${query.toString()}#resultados`);
  };

  const units = billableUnits(range.startDate, range.endDate);
  const datesSummary =
    datesTouched && range.startDate && range.endDate
      ? `${formatRangeShort(range.startDate, range.endDate)} · ${units} ${
          units === 1 ? "dia" : "dias"
        }`
      : "Qualquer data";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/45 p-0 pt-[env(safe-area-inset-top)] backdrop-blur-[2px] sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          close();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Buscar cuidado para seu pet"
        className="flex max-h-[92vh] w-full max-w-[620px] flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]"
      >
        <div className="flex items-center justify-between px-5 pb-1 pt-4 sm:px-6">
          <p className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
            Buscar cuidado
          </p>
          <button
            type="button"
            onClick={close}
            aria-label="Fechar busca"
            className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-sand hover:text-ink"
          >
            <LuX size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="flex border-b border-line px-2 sm:px-4">
          {STEPS.map((label, index) => (
            <button
              key={label}
              type="button"
              onClick={() => goTo(index)}
              className={`relative flex-1 px-2 py-3.5 text-sm font-extrabold transition ${
                step === index ? "text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {label}
              <span
                className={`absolute inset-x-2 bottom-0 h-[3px] rounded-full transition ${
                  step === index ? "bg-coral" : "bg-transparent"
                }`}
              />
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          {step === 0 && (
            <div>
              <h2 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                Que tipo de cuidado você precisa?
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                Escolha um serviço ou veja todas as opções disponíveis.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setService("todos")}
                  aria-pressed={service === "todos"}
                  className={`flex items-center gap-2.5 rounded-2xl border-2 px-3.5 py-3 text-left transition ${
                    service === "todos"
                      ? "border-coral bg-coral-soft/60"
                      : "border-line bg-white hover:border-ink/25"
                  }`}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-coral-soft text-coral-dark">
                    <LuPawPrint size={17} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 text-sm font-extrabold text-ink">
                    Todos os serviços
                  </span>
                </button>

                {SERVICE_IDS.map((id) => {
                  const meta = SERVICE_META[id];
                  const Icon = meta.icon;
                  const selected = service === id;

                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setService(id)}
                      aria-pressed={selected}
                      className={`flex items-center gap-2.5 rounded-2xl border-2 px-3.5 py-3 text-left transition ${
                        selected
                          ? "border-coral bg-coral-soft/60"
                          : "border-line bg-white hover:border-ink/25"
                      }`}
                    >
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                          selected ? "bg-coral text-white" : "bg-sand text-ink"
                        }`}
                      >
                        <Icon size={17} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 text-sm font-extrabold leading-tight text-ink">
                        {meta.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {(
                  [
                    { id: "quintal", label: "Casas com quintal" },
                    { id: "gatos", label: "Só gatos" },
                    { id: "filhotes", label: "Aceita filhotes" },
                    { id: "idosos", label: "Aceita idosos" },
                    { id: "senior", label: "Toca Sênior" },
                    { id: "exoticos", label: "Exóticos" },
                    { id: "exclusivo", label: "Santuário 1x1" },
                  ] as const
                ).map((item) => {
                  const active = params?.get("cat") === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        close();
                        router.push(`/?cat=${item.id}#resultados`);
                      }}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition ${
                        active
                          ? "border-ink bg-ink text-cream"
                          : "border-line text-ink hover:border-ink/30"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                Para onde seu pet vai?
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                Escolha uma cidade, digite outra cidade ou bairro, ou explore
                todos os destinos.
              </p>

              <div className="mt-5">
                <label
                  htmlFor="search-destination"
                  className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted"
                >
                  Cidade ou bairro
                </label>
                <input
                  id="search-destination"
                  value={destination}
                  list="search-city-suggestions"
                  onChange={(event) => setDestination(event.target.value)}
                  placeholder="Ex.: Balneário Camboriú ou Centro"
                  autoComplete="off"
                  className="w-full rounded-xl border-2 border-line bg-white px-4 py-3 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/70 focus:border-coral"
                />
                <datalist id="search-city-suggestions">
                  {DESTINATIONS.map((item) => (
                    <option key={item.city} value={item.city}>
                      {item.city} — {item.uf}
                    </option>
                  ))}
                </datalist>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDestination("")}
                  aria-pressed={destination === ""}
                  className={`col-span-2 flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition ${
                    destination === ""
                      ? "border-coral bg-coral-soft/60"
                      : "border-line bg-white hover:border-ink/25"
                  }`}
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-coral-soft text-coral-dark">
                    <LuPawPrint size={18} aria-hidden="true" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-extrabold text-ink">
                      Qualquer lugar
                    </span>
                    <span className="block text-xs text-muted">
                      Ver todos os espaços disponíveis
                    </span>
                  </span>
                  {destination === "" && (
                    <LuCheck
                      size={18}
                      className="text-coral-dark"
                      aria-hidden="true"
                    />
                  )}
                </button>

                {DESTINATIONS.map((item) => {
                  const selected = destination === item.city;

                  return (
                    <button
                      key={item.city}
                      type="button"
                      onClick={() => setDestination(item.city)}
                      aria-pressed={selected}
                      className={`flex items-center gap-2.5 rounded-2xl border-2 px-3.5 py-3 text-left transition ${
                        selected
                          ? "border-coral bg-coral-soft/60"
                          : "border-line bg-white hover:border-ink/25"
                      }`}
                    >
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                          selected ? "bg-coral text-white" : "bg-sand text-ink"
                        }`}
                      >
                        <LuMapPin size={15} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-extrabold text-ink">
                          {item.city}
                        </span>
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted">
                          {item.uf}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                Quando você precisa?
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                Mostramos só os lugares livres para essas datas.
              </p>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-sand/70 px-4 py-3">
                <p className="text-sm font-extrabold text-ink">
                  {datesSummary}
                </p>
                {datesTouched && (
                  <button
                    type="button"
                    onClick={() => {
                      setRange(defaultRange());
                      setDatesTouched(false);
                    }}
                    className="shrink-0 text-xs font-extrabold text-coral-dark underline-offset-2 hover:underline"
                  >
                    Limpar datas
                  </button>
                )}
              </div>

              <div className="mt-3 overflow-hidden rounded-2xl border border-line">
                <PetCalendar
                  value={range}
                  onChange={(next) => {
                    setRange(next);
                    setDatesTouched(Boolean(next.startDate && next.endDate));
                  }}
                />
              </div>

              {!datesTouched && (
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  Sem datas escolhidas, a busca mostra todas as opções. Clique
                  em um dia de entrada e outro de saída para filtrar.
                </p>
              )}
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                Quantos pets vão?
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                Conte quantos pets vão ficar no mesmo lugar.
              </p>

              <div className="mt-5 flex items-center justify-between rounded-2xl border-2 border-line px-4 py-4">
                <div>
                  <p className="text-base font-extrabold text-ink">Pets</p>
                  <p className="text-sm text-muted">Cães e gatos, no total</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPets((value) => Math.max(1, value - 1))}
                    disabled={pets <= 1}
                    aria-label="Menos um pet"
                    className="grid h-10 w-10 place-items-center rounded-full border-2 border-line text-ink transition hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <LuMinus size={16} aria-hidden="true" />
                  </button>
                  <span
                    aria-live="polite"
                    className="w-7 text-center text-xl font-extrabold text-ink"
                  >
                    {pets}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPets((value) => Math.min(6, value + 1))}
                    disabled={pets >= 6}
                    aria-label="Mais um pet"
                    className="grid h-10 w-10 place-items-center rounded-full border-2 border-line text-ink transition hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <LuPlus size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="mt-5 rounded-2xl bg-sand/60 p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
                  Resumo da busca
                </p>
                <dl className="mt-3 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted">Serviço</dt>
                    <dd className="font-extrabold text-ink">
                      {service === "todos"
                        ? "Todos os serviços"
                        : SERVICE_META[service].label}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted">Destino</dt>
                    <dd className="font-extrabold text-ink">
                      {destination || "Qualquer lugar"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted">Datas</dt>
                    <dd className="text-right font-extrabold text-ink">
                      {datesTouched && range.startDate && range.endDate
                        ? formatRangeShort(range.startDate, range.endDate)
                        : "Qualquer data"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted">Pets</dt>
                    <dd className="font-extrabold text-ink">
                      {pets} {pets === 1 ? "pet" : "pets"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line bg-white px-5 py-4 sm:px-6">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => goTo(step - 1)}
              className="inline-flex h-12 items-center gap-2 rounded-xl px-4 text-sm font-extrabold text-ink transition hover:bg-sand"
            >
              <LuArrowLeft size={16} aria-hidden="true" />
              Voltar
            </button>
          ) : (
            <span className="hidden text-xs text-muted sm:block">
              Leva menos de um minuto.
            </span>
          )}

          {step < LAST_STEP ? (
            <button
              type="button"
              onClick={() => goTo(step + 1)}
              className="inline-flex h-12 items-center justify-center rounded-xl bg-ink px-7 text-sm font-extrabold text-cream transition hover:bg-moss-dark"
            >
              Próximo
            </button>
          ) : (
            <button
              type="button"
              onClick={applySearch}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark"
            >
              <LuSearch size={16} strokeWidth={2.5} aria-hidden="true" />
              Buscar lugares
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
