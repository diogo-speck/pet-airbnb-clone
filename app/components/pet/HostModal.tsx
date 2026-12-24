"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LuCheck,
  LuMinus,
  LuPawPrint,
  LuPlus,
  LuSparkles,
  LuX,
} from "react-icons/lu";
import toast from "react-hot-toast";

import { useHostModal } from "@/app/hooks/usePetUI";
import {
  approximateCoordinates,
  cityCoordinates,
  type Coordinates,
} from "@/lib/geo";

const LocationPicker = dynamic(
  () => import("./LocationMap").then((mod) => mod.LocationPicker),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-[260px] place-items-center rounded-2xl border-2 border-line bg-sage/50 text-sm font-bold text-muted">
        Carregando o mapa…
      </div>
    ),
  },
);
import { useDemo } from "./DemoProvider";
import {
  DESTINATIONS,
  EXOTIC_SPECIES_META,
  NICHE_FEATURES,
  SERVICE_IDS,
  SERVICE_META,
  SPECIALTY_META,
  listingHref,
  type ExoticSpeciesId,
  type NicheFeatureKey,
  type PetListing,
  type ServiceId,
  type SpeciesId,
  type SpecialtyId,
} from "./data";

const SERVICES: ServiceId[] = SERVICE_IDS;

const COVERS: { src: string; label: string }[] = [
  { src: "/images/pet/l1.jpg", label: "Quintal" },
  { src: "/images/pet/l2.jpg", label: "Sala com gato" },
  { src: "/images/pet/l4.jpg", label: "Pet sorridente" },
  { src: "/images/pet/l5.jpg", label: "Casa de praia" },
  { src: "/images/pet/l9.jpg", label: "Passeio" },
  { src: "/images/pet/l10.jpg", label: "Cuidado em casa" },
];

const COVER_GALLERY: Record<string, string[]> = {
  "/images/pet/l1.jpg": [
    "/images/pet/int1.jpg",
    "/images/pet/house1.jpg",
    "/images/pet/dog1.jpg",
    "/images/pet/cat4.jpg",
  ],
  "/images/pet/l2.jpg": [
    "/images/pet/int3.jpg",
    "/images/pet/cat2.jpg",
    "/images/pet/cat3.jpg",
    "/images/pet/int5.jpg",
  ],
  "/images/pet/l4.jpg": [
    "/images/pet/int3.jpg",
    "/images/pet/int5.jpg",
    "/images/pet/dog1.jpg",
    "/images/pet/dogcat.jpg",
  ],
  "/images/pet/l5.jpg": [
    "/images/pet/beach.jpg",
    "/images/pet/house1.jpg",
    "/images/pet/dog2.jpg",
    "/images/pet/int2.jpg",
  ],
  "/images/pet/l9.jpg": [
    "/images/pet/dog2.jpg",
    "/images/pet/dog1.jpg",
    "/images/pet/dogcat.jpg",
    "/images/pet/l3.jpg",
  ],
  "/images/pet/l10.jpg": [
    "/images/pet/int3.jpg",
    "/images/pet/cat1.jpg",
    "/images/pet/dog1.jpg",
    "/images/pet/int5.jpg",
  ],
  "/images/pet/l7.jpg": [
    "/images/pet/int2.jpg",
    "/images/pet/int4.jpg",
    "/images/pet/dogcat.jpg",
    "/images/pet/cat1.jpg",
  ],
};

const DEFAULT_COVER: Record<ServiceId, string> = {
  hospedagem: "/images/pet/l1.jpg",
  creche: "/images/pet/l4.jpg",
  passeio: "/images/pet/l9.jpg",
  visita: "/images/pet/l10.jpg",
  casa: "/images/pet/l7.jpg",
  treino: "/images/pet/l9.jpg",
};

const inputClass =
  "w-full rounded-xl border-2 border-line bg-white px-4 py-3 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/70 focus:border-coral";
const labelClass =
  "mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted";

const HostModal = () => {
  const isOpen = useHostModal((state) => state.isOpen);

  if (!isOpen) {
    return null;
  }

  return <HostDialog />;
};

const HostDialog = () => {
  const router = useRouter();
  const close = useHostModal((state) => state.onClose);
  const { addListing } = useDemo();

  const [service, setService] = useState<ServiceId>("hospedagem");
  const [city, setCity] = useState(DESTINATIONS[0].city);
  const [neighborhood, setNeighborhood] = useState("");
  const [pin, setPin] = useState<Coordinates | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [capacity, setCapacity] = useState(2);
  const [accepts, setAccepts] = useState<"todos" | SpeciesId>("todos");
  const [yard, setYard] = useState(false);
  const [cover, setCover] = useState(DEFAULT_COVER.hospedagem);
  const [error, setError] = useState("");
  const [specialties, setSpecialties] = useState<SpecialtyId[]>([]);
  const [exoticSpecies, setExoticSpecies] = useState<ExoticSpeciesId[]>([]);
  const [features, setFeatures] = useState<Record<NicheFeatureKey, boolean>>({
    accessible: false,
    nonSlip: false,
    ramps: false,
    nightLight: false,
    insulinSupport: false,
    catification: false,
    highWalls: false,
    quietSpace: false,
    offPeakWalks: false,
    terrariumPower: false,
    humidityControl: false,
    liveFood: false,
    vetStudent: false,
  });

  const toggleSpecialty = (id: SpecialtyId) => {
    const active = specialties.includes(id);
    setSpecialties(
      active
        ? specialties.filter((item) => item !== id)
        : [...specialties, id],
    );
    if (id === "exclusivo" && !active) {
      setCapacity(1);
    }
  };

  const toggleExotic = (id: ExoticSpeciesId) => {
    setExoticSpecies((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const toggleFeature = (key: NicheFeatureKey) => {
    setFeatures((current) => ({ ...current, [key]: !current[key] }));
  };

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

  const chooseService = (next: ServiceId) => {
    setService(next);
    setCover(DEFAULT_COVER[next]);
    if (next === "passeio" || next === "visita") {
      setYard(false);
    }
  };

  const allServices = (): ServiceId[] => {
    if (service === "creche") {
      return ["creche", "hospedagem"];
    }
    return [service];
  };

  const publish = () => {
    const numericPrice = Math.round(Number(price.replace(",", ".")));
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();

    if (cleanTitle.length < 6) {
      setError("Dê um título com pelo menos 6 letras para o seu espaço.");
      return;
    }

    if (cleanDescription.length < 20) {
      setError("Conte um pouco mais sobre o lugar e o cuidado (mínimo de 20 letras).");
      return;
    }

    if (!Number.isFinite(numericPrice) || numericPrice < 10) {
      setError("Informe um preço a partir de R$ 10.");
      return;
    }

    const destination =
      DESTINATIONS.find((item) => item.city === city) ?? DESTINATIONS[0];
    const unit = SERVICE_META[service].unit;
    const hasExotic = specialties.includes("exoticos");
    const hasExclusive = specialties.includes("exclusivo");
    // Walks are always for dogs, whatever was picked for the other services.
    const effectiveAccepts = hasExotic
      ? "exoticos"
      : service === "passeio"
        ? "caes"
        : accepts;
    const petsLabel =
      effectiveAccepts === "exoticos"
        ? "pets exóticos"
        : effectiveAccepts === "todos"
          ? "cães e gatos"
          : effectiveAccepts === "caes"
            ? "cães"
            : "gatos";
    const canHaveYard =
      !hasExotic && yard && (service === "hospedagem" || service === "creche");
    const activeFeatures = Object.fromEntries(
      NICHE_FEATURES.filter((feature) =>
        specialties.includes(feature.specialty),
      ).map((feature) => [feature.key, features[feature.key]]),
    ) as Record<NicheFeatureKey, boolean>;

    const listing: PetListing = {
      id: `meu-espaco-${Date.now()}`,
      title: cleanTitle,
      description: cleanDescription,
      city: destination.city,
      state: destination.uf,
      neighborhood: neighborhood.trim() || "Centro",
      ...(pin ? approximateCoordinates(pin) : {}),
      service,
      services: allServices(),
      price: Math.min(5000, numericPrice),
      priceUnit: unit,
      serviceRates: {
        [service]: Math.min(5000, numericPrice),
        ...(service === "creche"
          ? { hospedagem: Math.min(5000, numericPrice + 50) }
          : {}),
      },
      rating: 5,
      reviewCount: 0,
      isNew: true,
      images: [cover, ...(COVER_GALLERY[cover] ?? []).filter((src) => src !== cover)],
      capacity: hasExclusive ? 1 : capacity,
      species: hasExotic
        ? ["exoticos"]
        : effectiveAccepts === "todos"
          ? ["caes", "gatos"]
          : effectiveAccepts === "caes"
            ? ["caes"]
            : ["gatos"],
      petSizes: hasExotic
        ? ["pequeno"]
        : effectiveAccepts === "gatos"
          ? ["pequeno", "medio"]
          : ["pequeno", "medio", "grande"],
      onlyCats: !hasExotic && effectiveAccepts === "gatos",
      yard: canHaveYard,
      acceptsSeniors: specialties.includes("senior") || undefined,
      offersMedication: specialties.includes("senior") || undefined,
      specialties,
      exoticSpecies: hasExotic ? exoticSpecies : [],
      exclusiveOnly: hasExclusive,
      ...activeFeatures,
      amenities: [
        "Anfitrião verificado",
        "Atualizações diárias com fotos",
        "Cancelamento flexível",
        ...specialties.map((id) => SPECIALTY_META[id].label),
        effectiveAccepts === "gatos"
          ? "Ambiente exclusivo para gatos"
          : `Recebe ${petsLabel}`,
        ...(canHaveYard ? ["Quintal cercado com grama"] : []),
        service === "visita"
          ? "Vai até a casa do tutor"
          : service === "passeio"
            ? "Passeio com foco em sniffari"
            : "Rotina combinada com o tutor",
      ],
      host: {
        name: "Você",
        avatar: "/images/avatars/voce.jpg",
        since: 2026,
        superhost: false,
        bio: "Novo anfitrião no HospedaPet. Este espaço foi publicado na plataforma.",
        responseTime: "Responde em até 1 hora",
      },
      reviews: [],
    };

    addListing(listing);
    close();
    toast.success("Seu espaço está no ar!");
    router.push(listingHref(listing.id));
  };

  const canToggleYard = service === "hospedagem" || service === "creche";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          close();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Seja um anfitrião do HospedaPet"
        className="flex max-h-[94vh] w-full max-w-[720px] flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-7">
          <div>
            <p className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
              Seja um anfitrião do HospedaPet
            </p>
            <p className="text-xs text-muted">
              Seu espaço no ar em poucos passos.
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Fechar cadastro de anfitrião"
            className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-sand hover:text-ink"
          >
            <LuX size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          <div className="flex items-start gap-3 rounded-2xl bg-sage px-4 py-3.5 text-sm text-moss-dark">
            <LuSparkles size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p className="leading-relaxed">
              Seu espaço fica salvo na sua conta e aparece para todos os
              tutores. Publicar é gratuito.
            </p>
          </div>

          <section>
            <p className={labelClass}>O que você quer oferecer?</p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {SERVICES.map((id) => {
                const meta = SERVICE_META[id];
                const Icon = meta.icon;
                const selected = service === id;

                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => chooseService(id)}
                    aria-pressed={selected}
                    className={`flex flex-col items-start gap-2 rounded-2xl border-2 px-3.5 py-3.5 text-left transition ${
                      selected
                        ? "border-coral bg-coral-soft/60"
                        : "border-line hover:border-ink/25"
                    }`}
                  >
                    <Icon
                      size={20}
                      className={selected ? "text-coral-dark" : "text-ink"}
                      aria-hidden="true"
                    />
                    <span className="text-[13px] font-extrabold leading-tight text-ink">
                      {meta.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="host-city" className={labelClass}>
                Cidade
              </label>
              <select
                id="host-city"
                value={city}
                onChange={(event) => {
                  setCity(event.target.value);
                  setPin(null);
                }}
                className={`${inputClass} appearance-none`}
              >
                {DESTINATIONS.map((item) => (
                  <option key={item.city} value={item.city}>
                    {item.city} — {item.uf}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="host-neighborhood" className={labelClass}>
                Bairro
              </label>
              <input
                id="host-neighborhood"
                value={neighborhood}
                onChange={(event) => setNeighborhood(event.target.value)}
                placeholder="Ex.: Perdizes"
                className={inputClass}
              />
            </div>
          </section>

          <section>
            <p className={labelClass}>Onde fica? Toque no mapa</p>
            <LocationPicker
              center={cityCoordinates(city)}
              value={pin}
              onChange={setPin}
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs leading-relaxed text-muted">
                {pin
                  ? "Pino marcado. Mostramos só a região aproximada — nunca o endereço exato."
                  : "Toque no mapa ou arraste o pino. Se preferir, publique só com cidade e bairro."}
              </p>
              {pin && (
                <button
                  type="button"
                  onClick={() => setPin(null)}
                  className="text-xs font-extrabold text-coral-dark underline-offset-4 hover:underline"
                >
                  Limpar pino
                </button>
              )}
            </div>
          </section>

          <section className="space-y-4">
            <div>
              <label htmlFor="host-title" className={labelClass}>
                Título do espaço
              </label>
              <input
                id="host-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Ex.: Casa com quintal em Perdizes"
                className={inputClass}
                maxLength={70}
              />
            </div>
            <div>
              <label htmlFor="host-description" className={labelClass}>
                Descrição
              </label>
              <textarea
                id="host-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Conte como é o lugar, sua rotina com pets e o que os hóspedes podem esperar."
                rows={3}
                className={`${inputClass} resize-none leading-relaxed`}
                maxLength={600}
              />
              <p className="mt-1 text-right text-[11px] text-muted">
                {description.trim().length}/600
              </p>
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="host-price" className={labelClass}>
                Preço por {SERVICE_META[service].unit}
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-extrabold text-muted">
                  R$
                </span>
                <input
                  id="host-price"
                  value={price}
                  onChange={(event) =>
                    setPrice(event.target.value.replace(/[^\d,.]/g, ""))
                  }
                  inputMode="numeric"
                  placeholder="120"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            <div>
              <p className={labelClass}>Quantos pets por vez?</p>
              <div className="flex h-[46px] items-center justify-between rounded-xl border-2 border-line px-3">
                <button
                  type="button"
                  aria-label="Menos um pet"
                  onClick={() => setCapacity((value) => Math.max(1, value - 1))}
                  disabled={capacity <= 1}
                  className="grid h-8 w-8 place-items-center rounded-full border border-line text-ink transition hover:border-ink/40 disabled:opacity-35"
                >
                  <LuMinus size={14} aria-hidden="true" />
                </button>
                <span className="text-base font-extrabold text-ink">
                  {capacity} {capacity === 1 ? "pet" : "pets"}
                </span>
                <button
                  type="button"
                  aria-label="Mais um pet"
                  onClick={() => setCapacity((value) => Math.min(6, value + 1))}
                  disabled={capacity >= 6}
                  className="grid h-8 w-8 place-items-center rounded-full border border-line text-ink transition hover:border-ink/40 disabled:opacity-35"
                >
                  <LuPlus size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>

          <section
            className={
              service === "passeio" || specialties.includes("exoticos")
                ? "hidden"
                : undefined
            }
          >
            <p className={labelClass}>Quem você recebe?</p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "todos", label: "Cães e gatos" },
                  { id: "caes", label: "Só cães" },
                  { id: "gatos", label: "Só gatos" },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setAccepts(option.id)}
                  aria-pressed={accepts === option.id}
                  className={`rounded-full border-2 px-4 py-2 text-sm font-extrabold transition ${
                    accepts === option.id
                      ? "border-ink bg-ink text-cream"
                      : "border-line text-ink hover:border-ink/30"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {canToggleYard && (
              <button
                type="button"
                onClick={() => setYard((value) => !value)}
                aria-pressed={yard}
                className="mt-3 flex w-full items-center justify-between rounded-2xl border-2 border-line px-4 py-3 text-left transition hover:border-ink/25"
              >
                <span>
                  <span className="block text-sm font-extrabold text-ink">
                    Tem quintal ou pátio fechado?
                  </span>
                  <span className="block text-xs text-muted">
                    Ajuda tutores de cães grandes a encontrar você.
                  </span>
                </span>
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition ${
                    yard
                      ? "border-coral bg-coral text-white"
                      : "border-line text-transparent"
                  }`}
                >
                  <LuCheck size={14} strokeWidth={3} aria-hidden="true" />
                </span>
              </button>
            )}
          </section>

          <section>
            <p className={labelClass}>Selos de Especialidade</p>
            <p className="mb-3 text-xs leading-relaxed text-muted">
              Escolha o que você sabe cuidar além do básico. Cada selo mostra o
              seu espaço para tutores que procuram exatamente isso.
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {(Object.keys(SPECIALTY_META) as SpecialtyId[]).map((id) => {
                const meta = SPECIALTY_META[id];
                const Icon = meta.icon;
                const selected = specialties.includes(id);

                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleSpecialty(id)}
                    aria-pressed={selected}
                    className={`flex flex-col items-start gap-2 rounded-2xl border-2 px-3.5 py-3.5 text-left transition ${
                      selected
                        ? "border-coral bg-coral-soft/60"
                        : "border-line hover:border-ink/25"
                    }`}
                  >
                    <Icon
                      size={19}
                      className={selected ? "text-coral-dark" : "text-ink"}
                      aria-hidden="true"
                    />
                    <span className="text-[13px] font-extrabold leading-tight text-ink">
                      {meta.label}
                    </span>
                    <span className="text-[11px] leading-snug text-muted">
                      {meta.short}
                    </span>
                  </button>
                );
              })}
            </div>

            {specialties.includes("exoticos") && (
              <div className="mt-4 rounded-2xl border border-line bg-cream/60 p-4">
                <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  Espécies que você recebe
                </p>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(EXOTIC_SPECIES_META) as ExoticSpeciesId[]).map(
                    (id) => {
                      const meta = EXOTIC_SPECIES_META[id];
                      const selected = exoticSpecies.includes(id);

                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => toggleExotic(id)}
                          aria-pressed={selected}
                          className={`rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition ${
                            selected
                              ? "border-ink bg-ink text-cream"
                              : "border-line bg-white text-ink hover:border-ink/30"
                          }`}
                        >
                          {meta.label}
                        </button>
                      );
                    },
                  )}
                </div>
              </div>
            )}

            {specialties.length > 0 && (
              <div className="mt-4 space-y-2.5">
                {NICHE_FEATURES.filter((feature) =>
                  specialties.includes(feature.specialty),
                ).map((feature) => {
                  const Icon = feature.icon;
                  const active = features[feature.key];

                  return (
                    <button
                      key={feature.key}
                      type="button"
                      onClick={() => toggleFeature(feature.key)}
                      aria-pressed={active}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-line px-4 py-3 text-left transition hover:border-ink/25"
                    >
                      <span className="inline-flex items-center gap-2.5 text-sm font-extrabold text-ink">
                        <Icon
                          size={16}
                          className="shrink-0 text-coral-dark"
                          aria-hidden="true"
                        />
                        {feature.label}
                      </span>
                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition ${
                          active
                            ? "border-coral bg-coral text-white"
                            : "border-line text-transparent"
                        }`}
                      >
                        <LuCheck size={14} strokeWidth={3} aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section>
            <p className={labelClass}>Escolha uma foto de capa</p>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
              {COVERS.map((item) => {
                const selected = cover === item.src;

                return (
                  <button
                    key={item.src}
                    type="button"
                    onClick={() => setCover(item.src)}
                    aria-pressed={selected}
                    aria-label={`Foto de capa: ${item.label}`}
                    className={`group relative aspect-[4/3] overflow-hidden rounded-xl border-2 transition ${
                      selected
                        ? "border-coral ring-2 ring-coral/25"
                        : "border-transparent hover:border-ink/20"
                    }`}
                  >
                    <Image
                      src={item.src}
                      alt=""
                      fill
                      sizes="120px"
                      className="object-cover transition group-hover:scale-105"
                    />
                    {selected && (
                      <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-coral text-white shadow">
                        <LuCheck size={12} strokeWidth={3} aria-hidden="true" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="border-t border-line bg-white px-5 py-4 sm:px-7">
          {error && (
            <p
              role="alert"
              className="mb-3 rounded-xl bg-coral-soft px-3.5 py-2.5 text-sm font-bold text-coral-dark"
            >
              {error}
            </p>
          )}
          <div className="flex items-center justify-between gap-3">
            <span className="hidden items-center gap-1.5 text-xs text-muted sm:inline-flex">
              <LuPawPrint size={14} aria-hidden="true" />
              Feito para anfitriões de verdade.
            </span>
            <div className="ml-auto flex items-center gap-2.5">
              <button
                type="button"
                onClick={close}
                className="h-12 rounded-xl px-5 text-sm font-extrabold text-ink transition hover:bg-sand"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={publish}
                className="inline-flex h-12 items-center justify-center rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark"
              >
                Publicar espaço
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HostModal;
