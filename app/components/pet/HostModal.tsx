"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  LuCamera,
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
import { friendlyErrorMessage } from "@/lib/supabase-account";
import { useDemo } from "./DemoProvider";
import { SafePhoto } from "./Photo";
import {
  DESTINATIONS,
  EXOTIC_SPECIES_META,
  NICHE_FEATURES,
  SERVICE_IDS,
  SERVICE_META,
  SPECIALTY_META,
  listingHref,
  resolveCityInput,
  type ExoticSpeciesId,
  type NicheFeatureKey,
  type PetListing,
  type ServiceId,
  type SpeciesId,
  type SpecialtyId,
} from "./data";

const SERVICES: ServiceId[] = SERVICE_IDS;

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
  const { addListing, uploadPhoto, user } = useDemo();

  const [service, setService] = useState<ServiceId>("hospedagem");
  const [city, setCity] = useState(DESTINATIONS[0].city);
  const [uf, setUf] = useState(DESTINATIONS[0].uf);
  const [neighborhood, setNeighborhood] = useState("");
  const [pin, setPin] = useState<Coordinates | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [capacity, setCapacity] = useState(2);
  const [accepts, setAccepts] = useState<"todos" | SpeciesId>("todos");
  const [yard, setYard] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  // Id estável entre tentativas: se a rede cair depois de o banco gravar,
  // tentar de novo reusa o mesmo id (on_conflict ignora) e não duplica.
  const listingIdRef = useRef<string | null>(null);
  // Fotos já enviadas nesta abertura do formulário: retry não reenvia.
  const uploadedRef = useRef(new Map<File, string>());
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

  const publish = async () => {
    if (publishing) return;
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

    const destination = resolveCityInput(city, uf);
    if (!destination) {
      setError(
        "Informe a cidade e a UF com 2 letras (ex.: Balneário Camboriú, SC).",
      );
      return;
    }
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

    let images: string[] = [];
    if (photos.length > 0) {
      if (!user || user.isGuest) {
        setError("Entre na sua conta para enviar fotos, ou publique sem fotos por enquanto.");
        return;
      }
      setPublishing(true);
      try {
        images = await Promise.all(
          photos.map(async (file) => {
            const done = uploadedRef.current.get(file);
            if (done) return done;
            const url = await uploadPhoto("espaco", file);
            uploadedRef.current.set(file, url);
            return url;
          }),
        );
      } catch (uploadError) {
        setPublishing(false);
        setError(
          friendlyErrorMessage(
            uploadError,
            "Não foi possível enviar as fotos. Tente de novo.",
          ),
        );
        return;
      }
    }

    const listing: PetListing = {
      id: (listingIdRef.current ??= `meu-espaco-${Date.now()}`),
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
      images,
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
        id: user?.id,
        name: user?.name ?? "Você",
        avatar: user?.image ?? null,
        since: 2026,
        superhost: false,
        bio: "Novo anfitrião no HospedaPet. Este espaço foi publicado na plataforma.",
        responseTime: "Responde em até 1 hora",
      },
      reviews: [],
    };

    setPublishing(true);
    try {
      await addListing(listing);
    } catch (publishError) {
      setPublishing(false);
      setError(
        friendlyErrorMessage(
          publishError,
          "Não foi possível publicar agora. Confira a conexão e tente de novo — seu formulário continua aqui.",
        ),
      );
      return;
    }
    setPublishing(false);
    close();
    toast.success("Seu espaço está no ar!");
    router.push(listingHref(listing.id));
  };

  const canToggleYard = service === "hospedagem" || service === "creche";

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

          <section className="grid gap-4 sm:grid-cols-[1fr_88px_1fr]">
            <div>
              <label htmlFor="host-city" className={labelClass}>
                Cidade
              </label>
              <input
                id="host-city"
                value={city}
                list="host-city-suggestions"
                onChange={(event) => {
                  const next = event.target.value;
                  setCity(next);
                  const known = resolveCityInput(next);
                  if (known) {
                    setUf(known.uf);
                  }
                }}
                placeholder="Ex.: Balneário Camboriú"
                autoComplete="address-level2"
                className={inputClass}
              />
              <datalist id="host-city-suggestions">
                {DESTINATIONS.map((item) => (
                  <option key={item.city} value={item.city}>
                    {item.city} — {item.uf}
                  </option>
                ))}
              </datalist>
              <p className="mt-1.5 text-xs text-muted">
                Qualquer cidade vale — as sugestões são só um atalho.
              </p>
            </div>
            <div>
              <label htmlFor="host-uf" className={labelClass}>
                UF
              </label>
              <input
                id="host-uf"
                value={uf}
                onChange={(event) =>
                  setUf(event.target.value.toUpperCase().slice(0, 2))
                }
                placeholder="SC"
                autoComplete="address-level1"
                maxLength={2}
                className={`${inputClass} uppercase`}
              />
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
                  : resolveCityInput(city) &&
                      DESTINATIONS.some(
                        (item) => item.city === resolveCityInput(city)?.city,
                      )
                    ? "Toque no mapa ou arraste o pino. Se preferir, publique só com cidade e bairro."
                    : "Cidade nova no HospedaPet: arraste o mapa até ela e toque para marcar o pino, ou publique só com cidade e bairro."}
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
            <p className={labelClass}>Fotos do seu espaço (opcional)</p>
            <p className="mb-3 text-xs leading-relaxed text-muted">
              Envie fotos reais do lugar (até 8). Sem foto, o espaço aparece
              com a tela cinza de &quot;ainda não tem imagem&quot; — nunca com
              foto de outro lugar.
            </p>
            <div className="flex flex-wrap gap-2.5">
              {photoPreviews.map((src, index) => (
                <span key={src} className="relative block aspect-[4/3] w-28 overflow-hidden rounded-xl">
                  <SafePhoto src={src} alt={`Foto ${index + 1} do seu espaço`} sizes="112px" />
                  <button
                    type="button"
                    aria-label="Remover esta foto"
                    onClick={() => {
                      setPhotos((current) => current.filter((_, i) => i !== index));
                      setPhotoPreviews((current) => current.filter((_, i) => i !== index));
                    }}
                    className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-white/95 text-coral-dark shadow"
                  >
                    <LuX size={13} aria-hidden="true" />
                  </button>
                </span>
              ))}
              {photos.length < 8 && (
                <label className="grid aspect-[4/3] w-28 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line text-center text-xs font-extrabold text-coral-dark transition hover:border-coral">
                  <span>
                    <LuCamera size={20} className="mx-auto mb-1" aria-hidden="true" />
                    Adicionar foto
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    aria-label="Adicionar fotos do espaço"
                    className="hidden"
                    onChange={(event) => {
                      const files = Array.from(event.target.files ?? []).slice(0, 8 - photos.length);
                      event.target.value = "";
                      if (files.length === 0) return;
                      setPhotos((current) => [...current, ...files]);
                      setPhotoPreviews((current) => [...current, ...files.map((file) => URL.createObjectURL(file))]);
                    }}
                  />
                </label>
              )}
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
                onClick={() => void publish()}
                disabled={publishing}
                className="inline-flex h-12 items-center justify-center rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark disabled:opacity-60"
              >
                {publishing ? "Publicando…" : error ? "Tentar de novo" : "Publicar espaço"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HostModal;
