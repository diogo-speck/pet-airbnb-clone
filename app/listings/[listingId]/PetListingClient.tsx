"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { IconType } from "react-icons";
import {
  LuArrowLeft,
  LuAward,
  LuBaby,
  LuCalendarDays,
  LuCamera,
  LuCheck,
  LuChevronLeft,
  LuChevronRight,
  LuClock,
  LuDog,
  LuHeartHandshake,
  LuHeartPulse,
  LuHouse,
  LuMessageCircle,
  LuMessageSquare,
  LuPawPrint,
  LuShare2,
  LuShieldCheck,
  LuTrees,
  LuUsers,
  LuX,
} from "react-icons/lu";
import toast from "react-hot-toast";

import BookingCard from "@/app/components/pet/BookingCard";
import { useDemo } from "@/app/components/pet/DemoProvider";
import HeartButton from "@/app/components/pet/HeartButton";
import { AvatarPhoto, EmptyPhoto, SafePhoto } from "@/app/components/pet/Photo";
import MeetGreetModal from "@/app/components/pet/MeetGreetModal";
import {
  EXOTIC_SPECIES_META,
  NICHE_FEATURES,
  SERVICE_META,
  SIZE_LABEL,
  SPECIALTY_META,
  hostBackgroundCheck,
  hostRepeatClients,
  hostResponseRate,
  hostStarSitter,
  conversationHref,
  listingSpecialties,
  servicePrice,
  type PetListing,
  type Review,
} from "@/app/components/pet/data";
import { initials } from "@/app/components/pet/format";
import { cityCoordinates, isValidCoordinates } from "@/lib/geo";

const ApproximateMap = dynamic(
  () =>
    import("@/app/components/pet/LocationMap").then(
      (mod) => mod.ApproximateMap,
    ),
  { ssr: false },
);

const AVATAR_TONES = [
  "bg-coral-soft text-coral-dark",
  "bg-sage text-moss",
  "bg-sun/35 text-ink",
];

interface PetListingClientProps {
  listingId: string;
}

const PetListingClient: React.FC<PetListingClientProps> = ({ listingId }) => {
  const { findListing, ready } = useDemo();
  const listing = findListing(listingId);

  if (!listing && !ready) {
    return <DetailSkeleton />;
  }

  if (!listing) {
    return <ListingNotFound />;
  }

  return <ListingView key={listing.id} listing={listing} />;
};

const DetailSkeleton = () => (
  <div className="mx-auto w-full max-w-[1160px] animate-pulse px-5 py-10 sm:px-8 lg:px-10">
    <div className="h-4 w-40 rounded-full bg-sand" />
    <div className="mt-6 h-12 w-3/4 rounded-2xl bg-sand" />
    <div className="mt-3 h-5 w-1/2 rounded-full bg-sand" />
    <div className="mt-7 h-[280px] rounded-[28px] bg-sand sm:h-[400px]" />
    <div className="mt-8 grid gap-10 md:grid-cols-7">
      <div className="space-y-4 md:col-span-4">
        <div className="h-16 rounded-2xl bg-sand" />
        <div className="h-28 rounded-2xl bg-sand" />
        <div className="h-44 rounded-2xl bg-sand" />
      </div>
      <div className="h-[420px] rounded-[28px] bg-sand md:col-span-3" />
    </div>
  </div>
);

const ListingNotFound = () => (
  <div className="mx-auto w-full max-w-[1160px] px-5 py-16 sm:px-8 lg:px-10">
    <div className="mx-auto max-w-xl rounded-[2rem] border border-line bg-white px-6 py-12 text-center sm:px-10">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-coral-soft text-coral-dark">
        <LuPawPrint size={28} aria-hidden="true" />
      </span>
      <h1 className="mt-5 font-display text-4xl font-semibold tracking-[-0.025em] text-ink">
        Esse cantinho não existe (ainda)
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
        O endereço pode ter mudado ou o espaço saiu do ar. Que tal conhecer
        outros lugares que viram casa para o seu pet?
      </p>
      <Link
        href="/#resultados"
        className="mt-6 inline-flex items-center justify-center rounded-full bg-coral px-6 py-3 text-sm font-extrabold text-white transition hover:bg-coral-dark"
      >
        Explorar lugares
      </Link>
    </div>
  </div>
);

const Gallery = ({
  images,
  title,
}: {
  images: string[];
  title: string;
}) => {
  const photos = images;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
      if (event.key === "ArrowRight") {
        setActive((index) => (index + 1) % photos.length);
      }
      if (event.key === "ArrowLeft") {
        setActive((index) => (index - 1 + photos.length) % photos.length);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, photos.length]);

  const openAt = (index: number) => {
    setActive(index);
    setOpen(true);
  };

  if (photos.length === 0) {
    return (
      <div className="relative mt-6 h-[260px] overflow-hidden rounded-[28px] sm:h-[340px] md:h-[440px]">
        <EmptyPhoto label="Ainda não tem imagem deste espaço" />
      </div>
    );
  }

  return (
    <div className="relative mt-6">
      <div className="grid h-[260px] grid-cols-1 gap-2 overflow-hidden rounded-[28px] sm:h-[340px] md:h-[440px] md:grid-cols-4 md:grid-rows-2">
        <button
          type="button"
          onClick={() => openAt(0)}
          aria-label={`Abrir galeria de fotos de ${title}`}
          className="group relative overflow-hidden bg-sand md:col-span-2 md:row-span-2"
        >
          <SafePhoto
            src={photos[0]}
            alt={`${title} — foto principal`}
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition duration-700 group-hover:scale-[1.03]"
          />
        </button>

        {photos.slice(1, 5).map((src, index) => (
          <button
            key={`${src}-${index}`}
            type="button"
            onClick={() => openAt(index + 1)}
            aria-label={`Abrir foto ${index + 2} de ${title}`}
            className="group relative hidden overflow-hidden bg-sand md:block"
          >
            <SafePhoto
              src={src}
              alt={`${title} — foto ${index + 2}`}
              sizes="25vw"
              className="object-cover transition duration-700 group-hover:scale-[1.05]"
            />
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => openAt(0)}
        className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/95 px-4 py-2.5 text-xs font-extrabold text-ink shadow-md backdrop-blur transition hover:bg-white"
      >
        <LuCamera size={15} aria-hidden="true" />
        Ver todas as fotos
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Fotos de ${title}`}
          className="fixed inset-0 z-[80] flex flex-col bg-ink/95 p-4 text-cream backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setOpen(false);
            }
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-extrabold">
              {active + 1} <span className="text-cream/55">/ {photos.length}</span>
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar galeria"
              className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-cream transition hover:bg-white/20"
            >
              <LuX size={20} aria-hidden="true" />
            </button>
          </div>

          <div className="relative mx-auto my-4 min-h-0 w-full max-w-5xl flex-1">
            <SafePhoto
              src={photos[active]}
              alt={`${title} — foto ${active + 1}`}
              sizes="90vw"
              className="object-contain"
            />

            <button
              type="button"
              onClick={() =>
                setActive((index) => (index - 1 + photos.length) % photos.length)
              }
              aria-label="Foto anterior"
              className="absolute left-0 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-lg transition hover:scale-105 hover:bg-white"
            >
              <LuChevronLeft size={22} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setActive((index) => (index + 1) % photos.length)}
              aria-label="Próxima foto"
              className="absolute right-0 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-lg transition hover:scale-105 hover:bg-white"
            >
              <LuChevronRight size={22} aria-hidden="true" />
            </button>
          </div>

          <div className="no-scrollbar mx-auto flex max-w-full gap-2 overflow-x-auto pb-1">
            {photos.map((src, index) => (
              <button
                key={`${src}-thumb-${index}`}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Ver foto ${index + 1}`}
                aria-current={index === active}
                className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                  index === active
                    ? "border-sun opacity-100"
                    : "border-transparent opacity-55 hover:opacity-90"
                }`}
              >
                <SafePhoto src={src} alt="" sizes="80px" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const Fact = ({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: IconType;
  title: string;
  subtitle: string;
}) => (
  <div className="flex items-start gap-3 rounded-2xl bg-cream/70 p-3.5">
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-coral-dark shadow-sm">
      <Icon size={18} aria-hidden="true" />
    </span>
    <span className="min-w-0">
      <span className="block text-sm font-extrabold leading-snug text-ink">
        {title}
      </span>
      <span className="mt-0.5 block text-xs leading-snug text-muted">
        {subtitle}
      </span>
    </span>
  </div>
);

function speciesTitle(listing: PetListing) {
  if (listing.onlyCats) {
    return "Só gatos";
  }
  if (listing.species.length === 2) {
    return "Cães e gatos";
  }
  return listing.species[0] === "caes" ? "Só cães" : "Só gatos";
}

function speciesLower(listing: PetListing) {
  if (listing.onlyCats) {
    return "gatos";
  }
  if (listing.species.length === 2) {
    return "cães e gatos";
  }
  return listing.species[0] === "caes" ? "cães" : "gatos";
}

function sizesTitle(listing: PetListing) {
  if (listing.petSizes.length === 3) {
    return "Pequeno, médio e grande";
  }
  return `Porte ${listing.petSizes.map((size) => SIZE_LABEL[size]).join(" e ")}`;
}

const ReviewCard = ({
  review,
  wide,
  index,
}: {
  review: Review;
  wide: boolean;
  index: number;
}) => (
  <article
    className={`rounded-3xl border border-line bg-white p-5 ${
      wide ? "sm:col-span-2" : ""
    }`}
  >
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-0.5 text-[#d69417]">
        {Array.from({ length: review.rating }).map((_, star) => (
          <LuPawPrint
            key={star}
            size={13}
            fill="currentColor"
            strokeWidth={0}
            aria-hidden="true"
          />
        ))}
      </span>
      <span className="text-xs text-muted">{review.date}</span>
    </div>
    <p className="mt-3 text-sm leading-relaxed text-ink/85">“{review.text}”</p>
    <div className="mt-4 flex items-center gap-2.5">
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-extrabold ${
          AVATAR_TONES[index % AVATAR_TONES.length]
        }`}
      >
        {initials(review.author)}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-extrabold text-ink">
          {review.author}
        </span>
        <span className="block truncate text-xs text-muted">{review.pet}</span>
      </span>
    </div>
  </article>
);

const ListingView = ({ listing }: { listing: PetListing }) => {
  const router = useRouter();
  const { userReviews, ensureConversation, user, uploadPhoto, setListingPhotos } = useDemo();
  const [photoBusy, setPhotoBusy] = useState(false);
  const isOwnListing = Boolean(user && !user.isGuest && listing.host.id && listing.host.id === user.id);
  const [meetOpen, setMeetOpen] = useState(false);
  const meta = SERVICE_META[listing.service];
  const ServiceIcon = meta.icon;
  const host = listing.host;
  const yard = listing.yard;
  const speciesCount = speciesLower(listing);
  const starSitter = hostStarSitter(host);
  const specialties = listingSpecialties(listing);
  const nicheFeatures = NICHE_FEATURES.filter((feature) =>
    Boolean(listing[feature.key]),
  );
  const exoticLabels = (listing.exoticSpecies ?? []).map(
    (species) => EXOTIC_SPECIES_META[species]?.label ?? species,
  );
  const backgroundCheck = hostBackgroundCheck(host);
  const responseRate = hostResponseRate(host);
  const repeatClients = hostRepeatClients(host, listing.reviewCount);
  const extraReviews: Review[] = userReviews
    .filter((review) => review.listingId === listing.id)
    .map((review) => ({
      id: review.id,
      author: review.author,
      pet: review.pet,
      rating: review.rating,
      date: review.date,
      text: review.text,
    }));
  const reviews = [...extraReviews, ...listing.reviews];
  const reviewCount = listing.reviewCount + extraReviews.length;

  const [openingChat, setOpeningChat] = useState(false);
  const openMessage = async () => {
    if (openingChat) return;
    setOpeningChat(true);
    try {
      const conversationId = await ensureConversation(listing.id);
      router.push(conversationHref(conversationId));
    } catch {
      // Provider já avisou o erro.
    } finally {
      setOpeningChat(false);
    }
  };

  const facts: { icon: IconType; title: string; subtitle: string }[] = [
    {
      icon: LuUsers,
      title: `Até ${listing.capacity} ${listing.capacity === 1 ? "pet" : "pets"}`,
      subtitle: "no mesmo espaço, com atenção",
    },
    {
      icon: speciesCount === "gatos" ? LuPawPrint : LuDog,
      title: speciesTitle(listing),
      subtitle: listing.onlyCats
        ? "Ambiente sem cães"
        : listing.species.length === 1
          ? listing.species[0] === "caes"
            ? "Ambiente sem gatos"
            : "Ambiente sem cães"
          : "Todos bem-vindos, com adaptação",
    },
    {
      icon: LuPawPrint,
      title: sizesTitle(listing),
      subtitle: "portes que o anfitrião recebe",
    },
    {
      icon: yard ? LuTrees : LuHouse,
      title: yard
        ? "Quintal fechado"
        : listing.service === "visita"
          ? "Na casa do tutor"
          : listing.service === "passeio"
            ? "Busca em casa"
            : listing.service === "casa"
              ? "Dorme na sua casa"
              : listing.service === "treino"
                ? "Treino em casa ou na rua"
                : "Ambiente interno",
      subtitle: yard
        ? "Grama e espaço para correr"
        : listing.service === "visita"
          ? "O anfitrião vai até você"
          : listing.service === "passeio"
            ? "Busca e devolve em casa"
            : listing.service === "casa"
              ? "Sua rotina e seu lar cuidados"
              : listing.service === "treino"
                ? "O treinador vai até você"
                : "Sem quintal, com sofá liberado",
    },
    ...(listing.acceptsPuppies
      ? [
          {
            icon: LuBaby,
            title: "Aceita filhotes",
            subtitle: "com paciência e adaptação",
          },
        ]
      : []),
    ...(listing.acceptsSeniors
      ? [
          {
            icon: LuClock,
            title: "Aceita pets idosos",
            subtitle: "ritmo leve e cuidado redobrado",
          },
        ]
      : []),
    ...(listing.offersMedication
      ? [
          {
            icon: LuHeartPulse,
            title: "Aplica medicação",
            subtitle: "combinada antes da reserva",
          },
        ]
      : []),
  ];

  const onShare = async () => {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({ title: listing.title, url });
        return;
      }

      await navigator.clipboard.writeText(url);
      toast.success("Link copiado.");
    } catch (error) {
      if ((error as Error)?.name === "AbortError") {
        return;
      }
      toast("Copie o link da barra de endereços.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1160px] px-5 pb-10 pt-6 sm:px-8 lg:px-10">
      <MeetGreetModal
        listing={listing}
        open={meetOpen}
        onClose={() => setMeetOpen(false)}
      />
      <Link
        href="/#resultados"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-muted transition hover:text-ink"
      >
        <LuArrowLeft size={15} aria-hidden="true" />
        Explorar outros lugares
      </Link>

      <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {starSitter && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-coral-soft px-3 py-1.5 text-[11px] font-extrabold text-coral-dark">
                <LuAward size={14} aria-hidden="true" />
                Star Sitter
              </span>
            )}
            {specialties.map((specialty) => {
              const meta = SPECIALTY_META[specialty];
              const Icon = meta.icon;

              return (
                <span
                  key={specialty}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-extrabold ${meta.tone}`}
                >
                  <Icon size={13} aria-hidden="true" />
                  {meta.label}
                </span>
              );
            })}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-extrabold text-ink">
              <ServiceIcon size={13} aria-hidden="true" />
              {meta.label}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1.5 text-[11px] font-extrabold text-moss">
              <LuShieldCheck size={13} aria-hidden="true" />
              {backgroundCheck === "avancado"
                ? "Antecedentes: verificação avançada"
                : "Antecedentes: verificação básica"}
            </span>
            {listing.isNew && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1.5 text-[11px] font-extrabold text-moss">
                Novo no HospedaPet
              </span>
            )}
          </div>

          <h1 className="mt-3 max-w-[760px] font-display text-[34px] font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-[44px]">
            {listing.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted">
            {reviewCount > 0 ? (
              <>
                <span className="inline-flex items-center gap-1 font-extrabold text-ink">
                  <LuPawPrint
                    size={14}
                    fill="currentColor"
                    strokeWidth={0}
                    aria-hidden="true"
                  />
                  {listing.rating.toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
                <span aria-hidden="true">·</span>
                <span className="underline decoration-line underline-offset-2">
                  {reviewCount} avaliações
                </span>
              </>
            ) : (
              <span className="font-extrabold text-ink">Espaço novo</span>
            )}
            <span aria-hidden="true">·</span>
            <span>
              {listing.neighborhood}, {listing.city} — {listing.state}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onShare}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-xs font-extrabold text-ink shadow-sm transition hover:border-ink/25"
          >
            <LuShare2 size={15} aria-hidden="true" />
            Compartilhar
          </button>
          <HeartButton
            listingId={listing.id}
            listingTitle={listing.title}
            className="shadow-sm"
          />
        </div>
      </div>

      <Gallery images={listing.images} title={listing.title} />

      {listing.paused && (
        <p
          role="status"
          className="mt-6 rounded-2xl bg-ink px-5 py-4 text-sm font-bold leading-relaxed text-cream"
        >
          {isOwnListing
            ? "Este espaço está pausado: ele saiu do catálogo, da busca e do mapa. Reative quando quiser na Área do anfitrião."
            : "Este espaço está pausado pelo anfitrião e não recebe reservas no momento."}
        </p>
      )}

      {isOwnListing && (
        <section className="mt-6 rounded-[28px] border border-line bg-white p-5">
          <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-ink">
            Fotos do seu espaço
          </h2>
          <p className="mt-1 text-sm text-muted">
            Adicione fotos reais do lugar. Sem foto, mostramos a tela cinza
            de &quot;ainda não tem imagem&quot;.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {listing.images.map((src) => (
              <span key={src} className="relative block h-24 w-32 overflow-hidden rounded-2xl">
                <SafePhoto src={src} alt="Foto do seu espaço" sizes="128px" />
                <button
                  type="button"
                  disabled={photoBusy}
                  aria-label="Remover esta foto"
                  onClick={async () => {
                    setPhotoBusy(true);
                    try {
                      await setListingPhotos(
                        listing.id,
                        listing.images.filter((item) => item !== src),
                      );
                      toast.success("Foto removida.");
                    } catch (error) {
                      toast.error(error instanceof Error ? error.message : "Não foi possível remover.");
                    } finally {
                      setPhotoBusy(false);
                    }
                  }}
                  className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-white/95 text-coral-dark shadow disabled:opacity-50"
                >
                  <LuX size={14} aria-hidden="true" />
                </button>
              </span>
            ))}
            <label className="grid h-24 w-32 cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-line text-center text-xs font-extrabold text-coral-dark transition hover:border-coral">
              <span>
                <LuCamera size={20} className="mx-auto mb-1" aria-hidden="true" />
                {photoBusy ? "Enviando…" : "Adicionar foto"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-label="Adicionar foto do espaço"
                className="hidden"
                disabled={photoBusy || listing.images.length >= 8}
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  setPhotoBusy(true);
                  try {
                    const url = await uploadPhoto("espaco", file);
                    await setListingPhotos(listing.id, [...listing.images, url]);
                    toast.success("Foto adicionada.");
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : "Não foi possível enviar a foto.");
                  } finally {
                    setPhotoBusy(false);
                  }
                }}
              />
            </label>
          </div>
        </section>
      )}

      <div className="mt-8 grid gap-10 md:grid-cols-7 md:gap-10 lg:gap-14">
        <div className="space-y-8 md:col-span-4">
          <section>
            <div className="flex items-center gap-4">
              <span className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-full bg-sand ring-4 ring-sage">
                <AvatarPhoto src={host.avatar} alt={`Foto de ${host.name}`} sizes="56px" />
              </span>
              <div className="min-w-0">
                <p className="text-lg font-extrabold leading-snug text-ink">
                  Cuidado por {host.name}
                </p>
                <p className="text-sm text-muted">
                  {starSitter ? "Star Sitter" : "Anfitrião"} · recebe pets desde{" "}
                  {host.since}
                </p>
              </div>
              <span className="ml-auto hidden items-center gap-1.5 rounded-full bg-sage px-3 py-1.5 text-xs font-extrabold text-moss sm:inline-flex">
                <LuShieldCheck size={14} aria-hidden="true" />
                {backgroundCheck === "avancado"
                  ? "Verificação avançada"
                  : "Verificação básica"}
              </span>
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              {host.bio}
            </p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-ink">
              <span className="inline-flex items-center gap-2">
                <LuMessageCircle size={16} className="text-coral" aria-hidden="true" />
                {host.responseTime}
              </span>
              <span className="inline-flex items-center gap-2">
                <LuMessageSquare size={16} className="text-coral" aria-hidden="true" />
                {responseRate}% de resposta
              </span>
              <span className="inline-flex items-center gap-2">
                <LuCheck size={16} className="text-coral" aria-hidden="true" />
                {repeatClients}% clientes recorrentes
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setMeetOpen(true)}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-extrabold text-cream transition hover:bg-moss-dark"
              >
                <LuHeartHandshake size={16} aria-hidden="true" />
                Agendar Meet & Greet grátis
              </button>
              <button
                type="button"
                onClick={() => void openMessage()}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-5 text-sm font-extrabold text-ink transition hover:border-ink/30"
              >
                <LuMessageSquare size={16} aria-hidden="true" />
                Enviar mensagem
              </button>
            </div>
          </section>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {facts.map((fact) => (
              <Fact key={fact.title} {...fact} />
            ))}
          </div>

          {(specialties.length > 0 || nicheFeatures.length > 0) && (
            <section className="rounded-3xl border border-line bg-white p-6">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-coral-soft text-coral-dark">
                  <LuShieldCheck size={17} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-ink">
                    Cuidado especializado
                  </h2>
                  <p className="text-xs text-muted">
                    {specialties
                      .map((specialty) => SPECIALTY_META[specialty].label)
                      .join(" · ") || "Selos de Especialidade"}
                  </p>
                </div>
              </div>

              {listing.exclusiveOnly && (
                <p className="mt-4 rounded-2xl bg-sun/25 px-4 py-3 text-sm font-bold leading-relaxed text-ink">
                  Santuário 1x1: a agenda fica travada só para o seu pet.
                  Nenhum outro animal entra na casa durante a estadia — o termo
                  de exclusividade fica registrado na reserva.
                </p>
              )}

              {exoticLabels.length > 0 && (
                <p className="mt-4 text-sm font-bold text-ink">
                  Espécies aceitas:{" "}
                  <span className="font-semibold text-muted">
                    {exoticLabels.join(", ")}
                  </span>
                </p>
              )}

              {nicheFeatures.length > 0 && (
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {nicheFeatures.map((feature) => {
                    const Icon = feature.icon;

                    return (
                      <div
                        key={feature.key}
                        className="flex items-start gap-2.5 rounded-2xl bg-cream/70 px-3.5 py-3 text-sm font-semibold leading-snug text-ink"
                      >
                        <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white text-coral-dark shadow-sm">
                          <Icon size={15} aria-hidden="true" />
                        </span>
                        {feature.label}
                      </div>
                    );
                  })}
                </div>
              )}

              {listing.insulinSupport && (
                <p className="mt-4 text-xs leading-relaxed text-muted">
                  Protocolo de medicação: o horário e a dose combinados no
                  checkout ficam registrados na reserva. Em caso de atraso, o
                  tutor recebe um alerta.
                </p>
              )}
            </section>
          )}

          {listing.experience && (
            <section>
              <h2 className="font-display text-[28px] font-semibold tracking-[-0.02em] text-ink">
                Experiência com pets
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ink/85">
                {listing.experience}
              </p>
            </section>
          )}

          {listing.typicalDay && (
            <section className="rounded-3xl border border-line bg-white p-6">
              <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-ink">
                Um dia típico
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-ink/85">
                {listing.typicalDay}
              </p>
            </section>
          )}

          <section className="rounded-3xl bg-moss px-6 py-6 text-cream">
            <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em]">
              Reserva com tranquilidade
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm font-semibold text-cream/90">
              <li className="flex items-start gap-2.5">
                <LuShieldCheck size={17} className="mt-0.5 shrink-0 text-sun" aria-hidden="true" />
                Garantia HospedaPet: até R$ 25.000 para gastos veterinários elegíveis.
              </li>
              <li className="flex items-start gap-2.5">
                <LuHeartHandshake size={17} className="mt-0.5 shrink-0 text-sun" aria-hidden="true" />
                Meet & Greet gratuito antes de reservar com um novo anfitrião.
              </li>
              <li className="flex items-start gap-2.5">
                <LuMessageSquare size={17} className="mt-0.5 shrink-0 text-sun" aria-hidden="true" />
                Suporte 24 horas por dia, todos os dias.
              </li>
            </ul>
            <Link
              href="/seguranca"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-sun underline-offset-4 transition hover:underline"
            >
              Ver como cuidamos da segurança
            </Link>
          </section>

          <hr className="border-line" />

          <section>
            <h2 className="font-display text-[28px] font-semibold tracking-[-0.02em] text-ink">
              Sobre este lugar
            </h2>
            <p className="mt-3 whitespace-pre-line text-[15px] leading-[1.8] text-ink/85">
              {listing.description}
            </p>
          </section>

          <hr className="border-line" />

          <section>
            <h2 className="font-display text-[28px] font-semibold tracking-[-0.02em] text-ink">
              Serviços e preços
            </h2>

            {listing.services.length > 0 && (
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {listing.services.map((serviceId) => {
                  const service = SERVICE_META[serviceId];
                  const Icon = service.icon;
                  return (
                    <div
                      key={serviceId}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3"
                    >
                      <span className="inline-flex items-center gap-2 text-sm font-extrabold text-ink">
                        <Icon size={16} className="text-coral-dark" aria-hidden="true" />
                        {service.label}
                      </span>
                      <span className="text-sm text-muted">
                        <span className="font-extrabold text-ink">
                          {new Intl.NumberFormat("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                            maximumFractionDigits: 0,
                          }).format(servicePrice(listing, serviceId))}
                        </span>{" "}
                        / {service.unit}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <hr className="border-line" />

          <section>
            <h2 className="font-display text-[28px] font-semibold tracking-[-0.02em] text-ink">
              O que este lugar oferece
            </h2>

            <div className="mt-5 grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
              {listing.amenities.map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-start gap-2.5 text-sm font-semibold leading-snug text-ink"
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage text-moss">
                    <LuCheck size={12} strokeWidth={3} aria-hidden="true" />
                  </span>
                  {amenity}
                </div>
              ))}
            </div>
          </section>

          <hr className="border-line" />

          <section>
            <h2 className="font-display text-[28px] font-semibold tracking-[-0.02em] text-ink">
              Onde seu pet vai ficar
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              {listing.neighborhood}, {listing.city} — {listing.state}
            </p>

            <div className="mt-4">
              <ApproximateMap
                center={
                  isValidCoordinates(listing)
                    ? listing
                    : cityCoordinates(listing.city)
                }
                label={`${listing.neighborhood}, ${listing.city}`}
              />
            </div>
            <p className="mt-3 max-w-xl text-xs leading-relaxed text-muted">
              O círculo mostra a região aproximada do espaço. O endereço
              exato é combinado com o anfitrião depois que a reserva é
              confirmada.
            </p>

            <p className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-muted">
              <LuCalendarDays size={14} aria-hidden="true" />
              Datas ocupadas aparecem bloqueadas no calendário de reserva.
            </p>
          </section>

          <hr className="border-line" />

          <section>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-display text-[28px] font-semibold tracking-[-0.02em] text-ink">
                {reviews.length > 0
                  ? "Quem já deixou o pet aqui"
                  : "Ainda sem avaliações"}
              </h2>
              {reviewCount > 0 && (
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-2 text-xs font-extrabold text-ink">
                  <LuPawPrint
                    size={14}
                    fill="currentColor"
                    strokeWidth={0}
                    className="text-[#d69417]"
                    aria-hidden="true"
                  />
                  {listing.rating.toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                  <span className="font-semibold text-muted">
                    · {reviewCount} avaliações
                  </span>
                </span>
              )}
            </div>

            {reviews.length > 0 ? (
              <>
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-moss">
                  <LuShieldCheck size={13} aria-hidden="true" />
                  Avaliações de tutores que reservaram pelo HospedaPet
                </p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {reviews.map((review, index) => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      index={index}
                      wide={
                        reviews.length % 2 === 1 && index === reviews.length - 1
                      }
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="mt-5 rounded-3xl border border-dashed border-line bg-white p-6 text-sm leading-relaxed text-muted">
                Este espaço acabou de entrar no ar. Seja um dos primeiros a
                deixar seu pet aqui e conte como foi a experiência.
              </div>
            )}
          </section>
        </div>

        <aside className="order-first md:order-last md:col-span-3">
          <div className="md:sticky md:top-28">
            {listing.paused && !isOwnListing ? (
              <div className="rounded-[28px] border border-line bg-white p-6 text-sm leading-relaxed text-muted">
                <p className="font-extrabold text-ink">Espaço pausado</p>
                <p className="mt-1">
                  O anfitrião pausou este espaço, então não dá para reservar
                  agora. Que tal outro cantinho por perto?
                </p>
              </div>
            ) : (
              <BookingCard listing={listing} />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default PetListingClient;
