"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  LuCalendarDays,
  LuHouse,
  LuPause,
  LuPencil,
  LuPlay,
  LuPlus,
  LuTrash2,
  LuTriangleAlert,
  LuX,
} from "react-icons/lu";

import {
  useDemo,
  type HostReservation,
} from "@/app/components/pet/DemoProvider";
import {
  DESTINATIONS,
  listingHref,
  resolveCityInput,
  SERVICE_META,
  type PetListing,
} from "@/app/components/pet/data";
import {
  brl,
  formatRangeLong,
  parseDateValue,
  priceLabel,
} from "@/app/components/pet/format";
import { AvatarPhoto, SafePhoto } from "@/app/components/pet/Photo";
import { useAuthModal, useHostModal } from "@/app/hooks/usePetUI";
import useScrollToTop from "@/app/hooks/useScrollToTop";

const inputClass =
  "w-full rounded-xl border-2 border-line bg-white px-4 py-3 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/70 focus:border-coral";
const labelClass =
  "mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted";

function reservationStatus(reservation: HostReservation): {
  label: string;
  future: boolean;
} {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = parseDateValue(reservation.startDate.slice(0, 10));
  const end = parseDateValue(reservation.endDate.slice(0, 10));
  if (end && end < today) return { label: "Concluída", future: false };
  if (start && start > today) return { label: "Próxima", future: true };
  return { label: "Em andamento", future: true };
}

const HostClient = () => {
  useScrollToTop();
  const {
    ready,
    user,
    myListings,
    updateListing,
    setListingPaused,
    deleteListing,
    hostReservations,
    uploadPhoto,
  } = useDemo();
  const openAuth = useAuthModal((state) => state.open);
  const openHost = useHostModal((state) => state.onOpen);
  const loggedIn = Boolean(user && !user.isGuest);

  const [reservations, setReservations] = useState<HostReservation[]>([]);
  const [reservationsError, setReservationsError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<PetListing | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadReservations = useCallback(async () => {
    if (!loggedIn) return;
    try {
      setReservations(await hostReservations());
      setReservationsError("");
    } catch (error) {
      setReservationsError(
        error instanceof Error
          ? error.message
          : "Não foi possível ler as reservas recebidas.",
      );
    }
  }, [hostReservations, loggedIn]);

  useEffect(() => {
    // Reservas recebidas vêm do banco ao abrir a área do anfitrião.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadReservations();
  }, [loadReservations]);

  const futureByListing = useMemo(() => {
    const map = new Map<string, number>();
    for (const reservation of reservations) {
      if (reservationStatus(reservation).future) {
        map.set(
          reservation.listingId,
          (map.get(reservation.listingId) ?? 0) + 1,
        );
      }
    }
    return map;
  }, [reservations]);

  const togglePaused = async (listing: PetListing) => {
    setBusyId(listing.id);
    try {
      await setListingPaused(listing.id, !listing.paused);
      toast.success(
        listing.paused
          ? "Espaço reativado e visível no catálogo."
          : "Espaço pausado: saiu do catálogo, da busca e do mapa.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Não foi possível salvar.",
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[960px] px-5 pb-16 pt-8 sm:px-8 md:pt-12">
      <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
        Área do anfitrião
      </p>
      <h1 className="mt-2 font-display text-[38px] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[46px]">
        Meus espaços
      </h1>
      <p className="mt-3 max-w-[620px] text-sm leading-relaxed text-muted">
        Edite, pause ou exclua seus espaços e acompanhe as reservas que você
        recebeu. Espaço pausado sai do catálogo, da busca e do mapa — só você
        continua vendo.
      </p>

      {!ready ? (
        <div className="mt-8 space-y-4" aria-label="Carregando seus espaços">
          <div className="h-36 animate-pulse rounded-[28px] bg-sand/60" />
          <div className="h-36 animate-pulse rounded-[28px] bg-sand/60" />
        </div>
      ) : myListings.length === 0 ? (
        <div className="mt-8 rounded-[28px] border border-line bg-white p-8 text-center shadow-[0_12px_34px_rgba(34,48,42,0.07)]">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-coral-soft text-coral-dark">
            <LuHouse size={24} aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
            {loggedIn
              ? "Você ainda não publicou nenhum espaço"
              : "Entre para ver seus espaços"}
          </h2>
          <p className="mx-auto mt-2 max-w-[440px] text-sm leading-relaxed text-muted">
            {loggedIn
              ? "Publique seu cantinho e receba reservas de tutores da sua região. Leva poucos minutos."
              : "Seus espaços publicados e as reservas recebidas ficam na sua conta."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {!loggedIn && (
              <button
                type="button"
                onClick={() => openAuth("login")}
                className="inline-flex h-12 items-center justify-center rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark"
              >
                Entrar
              </button>
            )}
            <button
              type="button"
              onClick={openHost}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-line bg-white px-6 text-sm font-extrabold text-ink transition hover:border-coral"
            >
              <LuPlus size={16} aria-hidden="true" />
              Publicar meu espaço
            </button>
          </div>
        </div>
      ) : (
        <>
          {!loggedIn && (
            <p className="mt-6 rounded-2xl bg-sand px-4 py-3 text-sm font-bold text-ink">
              Estes espaços estão salvos neste aparelho. Entre na sua conta
              para eles irem para o banco e você ver as reservas recebidas.
            </p>
          )}

          <div className="mt-8 space-y-5">
            {myListings.map((listing) => {
              const futureCount = futureByListing.get(listing.id) ?? 0;
              const busy = busyId === listing.id;
              return (
                <article
                  key={listing.id}
                  className="overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_12px_34px_rgba(34,48,42,0.07)]"
                >
                  <div className="flex flex-col gap-5 p-5 sm:flex-row sm:p-6">
                    <Link
                      href={listingHref(listing.id)}
                      className="relative block h-44 w-full shrink-0 overflow-hidden rounded-2xl bg-sand sm:h-36 sm:w-52"
                    >
                      <SafePhoto
                        src={listing.images[0]}
                        alt={listing.title}
                        sizes="(max-width: 640px) 100vw, 208px"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="min-w-0 truncate text-lg font-extrabold text-ink">
                          {listing.title}
                        </h2>
                        {listing.paused ? (
                          <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-cream">
                            Pausado
                          </span>
                        ) : (
                          <span className="rounded-full bg-moss/15 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-moss">
                            No ar
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-muted">
                        {SERVICE_META[listing.service].label} ·{" "}
                        {listing.neighborhood}, {listing.city} ·{" "}
                        {priceLabel(listing.price, listing.priceUnit)}
                      </p>
                      {futureCount > 0 && (
                        <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-coral-dark">
                          <LuCalendarDays size={15} aria-hidden="true" />
                          {futureCount === 1
                            ? "1 reserva futura"
                            : `${futureCount} reservas futuras`}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            setEditingId(
                              editingId === listing.id ? null : listing.id,
                            )
                          }
                          className="inline-flex h-10 items-center gap-2 rounded-xl border-2 border-line px-4 text-sm font-extrabold text-ink transition hover:border-coral disabled:opacity-60"
                        >
                          <LuPencil size={15} aria-hidden="true" />
                          Editar
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void togglePaused(listing)}
                          className="inline-flex h-10 items-center gap-2 rounded-xl border-2 border-line px-4 text-sm font-extrabold text-ink transition hover:border-coral disabled:opacity-60"
                        >
                          {listing.paused ? (
                            <>
                              <LuPlay size={15} aria-hidden="true" />
                              Reativar
                            </>
                          ) : (
                            <>
                              <LuPause size={15} aria-hidden="true" />
                              Pausar
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setDeleting(listing)}
                          className="inline-flex h-10 items-center gap-2 rounded-xl border-2 border-line px-4 text-sm font-extrabold text-coral-dark transition hover:border-coral-dark disabled:opacity-60"
                        >
                          <LuTrash2 size={15} aria-hidden="true" />
                          Excluir
                        </button>
                      </div>
                    </div>
                  </div>

                  {editingId === listing.id && (
                    <EditListingForm
                      listing={listing}
                      onClose={() => setEditingId(null)}
                      onSave={async (patch) => {
                        await updateListing(listing.id, patch);
                        toast.success("Espaço atualizado.");
                        setEditingId(null);
                      }}
                      onUploadPhoto={(file) => uploadPhoto("espaco", file)}
                    />
                  )}
                </article>
              );
            })}
          </div>

          <button
            type="button"
            onClick={openHost}
            className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-line bg-white px-6 text-sm font-extrabold text-ink transition hover:border-coral"
          >
            <LuPlus size={16} aria-hidden="true" />
            Publicar outro espaço
          </button>

          {loggedIn && (
            <section className="mt-12">
              <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-ink">
                Reservas recebidas
              </h2>
              {reservationsError ? (
                <div className="mt-4 rounded-2xl bg-coral-soft px-4 py-3 text-sm font-bold text-coral-dark">
                  {reservationsError}{" "}
                  <button
                    type="button"
                    onClick={() => void loadReservations()}
                    className="underline"
                  >
                    Tentar de novo
                  </button>
                </div>
              ) : reservations.length === 0 ? (
                <p className="mt-4 rounded-[28px] border border-line bg-white px-6 py-8 text-center text-sm text-muted">
                  Nenhuma reserva recebida ainda. Quando um tutor reservar um
                  dos seus espaços, ela aparece aqui.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {reservations.map((reservation) => {
                    const status = reservationStatus(reservation);
                    const start = parseDateValue(
                      reservation.startDate.slice(0, 10),
                    );
                    const end = parseDateValue(
                      reservation.endDate.slice(0, 10),
                    );
                    return (
                      <article
                        key={reservation.id}
                        className="rounded-[28px] border border-line bg-white p-5 shadow-[0_12px_34px_rgba(34,48,42,0.07)] sm:p-6"
                      >
                        <div className="flex flex-wrap items-start gap-4">
                          <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-full bg-sand">
                            <AvatarPhoto
                              src={reservation.guestImage}
                              sizes="48px"
                            />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-extrabold text-ink">
                                {reservation.guestName}
                              </h3>
                              <span
                                className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide ${
                                  status.future
                                    ? "bg-moss/15 text-moss"
                                    : "bg-sand text-muted"
                                }`}
                              >
                                {status.label}
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-muted">
                              {reservation.listingTitle}
                              {reservation.listingPaused
                                ? " (espaço pausado)"
                                : ""}
                            </p>
                            <p className="mt-1 text-sm font-bold text-ink">
                              {formatRangeLong(start, end)} ·{" "}
                              {reservation.nights}{" "}
                              {reservation.nights === 1 ? "noite" : "noites"}
                            </p>
                            <p className="mt-1 text-sm text-muted">
                              {reservation.petNames.length > 0
                                ? `Pet: ${reservation.petNames.join(", ")}`
                                : `${reservation.pets} ${reservation.pets === 1 ? "pet" : "pets"}`}
                              {reservation.service
                                ? ` · ${SERVICE_META[reservation.service as keyof typeof SERVICE_META]?.label ?? reservation.service}`
                                : ""}
                            </p>
                            {reservation.careNotes && (
                              <p className="mt-2 rounded-xl bg-sand/70 px-3.5 py-2.5 text-sm text-ink">
                                {reservation.careNotes}
                              </p>
                            )}
                          </div>
                          <p className="text-lg font-extrabold text-ink">
                            {brl(reservation.totalPrice)}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </>
      )}

      {deleting && (
        <DeleteListingDialog
          listing={deleting}
          futureCount={futureByListing.get(deleting.id) ?? 0}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await deleteListing(deleting.id);
            toast.success("Espaço excluído.");
            setDeleting(null);
            void loadReservations();
          }}
          onPauseInstead={async () => {
            await setListingPaused(deleting.id, true);
            toast.success("Espaço pausado: saiu do catálogo.");
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
};

function EditListingForm({
  listing,
  onClose,
  onSave,
  onUploadPhoto,
}: {
  listing: PetListing;
  onClose: () => void;
  onSave: (patch: {
    title: string;
    description: string;
    city: string;
    state: string;
    neighborhood: string;
    price: number;
    capacity: number;
    yard: boolean;
    images: string[];
  }) => Promise<void>;
  onUploadPhoto: (file: File) => Promise<string>;
}) {
  const [title, setTitle] = useState(listing.title);
  const [description, setDescription] = useState(listing.description);
  const [city, setCity] = useState(listing.city);
  const [uf, setUf] = useState(listing.state);
  const [neighborhood, setNeighborhood] = useState(listing.neighborhood);
  const [price, setPrice] = useState(String(listing.price));
  const [capacity, setCapacity] = useState(listing.capacity);
  const [yard, setYard] = useState(listing.yard);
  const [images, setImages] = useState<string[]>(listing.images);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const addPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError("");
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files).slice(0, 8 - images.length)) {
        urls.push(await onUploadPhoto(file));
      }
      setImages((previous) => [...previous, ...urls].slice(0, 8));
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Não foi possível enviar a foto.",
      );
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    const numericPrice = Math.round(Number(price.replace(",", ".")));
    if (title.trim().length < 4) {
      setError("Dê um título com pelo menos 4 letras.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Informe um preço válido.");
      return;
    }
    const destination = resolveCityInput(city, uf);
    if (!destination || !neighborhood.trim()) {
      setError("Informe cidade, UF com 2 letras e bairro.");
      return;
    }
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        city: destination.city,
        state: destination.uf,
        neighborhood: neighborhood.trim(),
        price: Math.min(5000, numericPrice),
        capacity,
        yard,
        images,
      });
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Não foi possível salvar. Tente de novo.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="space-y-4 border-t border-line bg-cream/60 p-5 sm:p-6"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold text-ink">Editar espaço</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar edição"
          className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-white hover:text-ink"
        >
          <LuX size={18} aria-hidden="true" />
        </button>
      </div>

      <div>
        <label htmlFor={`edit-title-${listing.id}`} className={labelClass}>
          Título
        </label>
        <input
          id={`edit-title-${listing.id}`}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor={`edit-description-${listing.id}`} className={labelClass}>
          Descrição
        </label>
        <textarea
          id={`edit-description-${listing.id}`}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={4}
          className={`${inputClass} resize-y`}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`edit-city-${listing.id}`} className={labelClass}>
            Cidade
          </label>
          <input
            id={`edit-city-${listing.id}`}
            value={city}
            list={`edit-city-suggestions-${listing.id}`}
            onChange={(event) => {
              const next = event.target.value;
              setCity(next);
              const known = resolveCityInput(next);
              if (known) {
                setUf(known.uf);
              }
            }}
            className={inputClass}
          />
          <datalist id={`edit-city-suggestions-${listing.id}`}>
            {DESTINATIONS.map((item) => (
              <option key={item.city} value={item.city}>
                {item.city} — {item.uf}
              </option>
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor={`edit-uf-${listing.id}`} className={labelClass}>
            UF
          </label>
          <input
            id={`edit-uf-${listing.id}`}
            value={uf}
            onChange={(event) =>
              setUf(event.target.value.toUpperCase().slice(0, 2))
            }
            maxLength={2}
            className={`${inputClass} uppercase`}
          />
        </div>
        <div>
          <label
            htmlFor={`edit-neighborhood-${listing.id}`}
            className={labelClass}
          >
            Bairro
          </label>
          <input
            id={`edit-neighborhood-${listing.id}`}
            value={neighborhood}
            onChange={(event) => setNeighborhood(event.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`edit-price-${listing.id}`} className={labelClass}>
            Preço ({listing.priceUnit})
          </label>
          <input
            id={`edit-price-${listing.id}`}
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            inputMode="decimal"
            className={inputClass}
          />
        </div>
        <div>
          <span className={labelClass}>Capacidade (pets)</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Diminuir capacidade"
              disabled={capacity <= 1}
              onClick={() => setCapacity((value) => Math.max(1, value - 1))}
              className="grid h-11 w-11 place-items-center rounded-xl border-2 border-line bg-white font-extrabold text-ink disabled:opacity-50"
            >
              −
            </button>
            <span className="min-w-8 text-center font-extrabold text-ink">
              {capacity}
            </span>
            <button
              type="button"
              aria-label="Aumentar capacidade"
              disabled={capacity >= 6}
              onClick={() => setCapacity((value) => Math.min(6, value + 1))}
              className="grid h-11 w-11 place-items-center rounded-xl border-2 border-line bg-white font-extrabold text-ink disabled:opacity-50"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-3 text-sm font-bold text-ink">
        <input
          type="checkbox"
          checked={yard}
          onChange={(event) => setYard(event.target.checked)}
          className="h-5 w-5 accent-[#c9472f]"
        />
        Tem quintal cercado
      </label>

      <div>
        <span className={labelClass}>Fotos do espaço</span>
        {images.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {images.map((image) => (
              <span
                key={image}
                className="relative block h-20 w-24 overflow-hidden rounded-xl bg-sand"
              >
                <SafePhoto src={image} alt="" sizes="96px" />
                <button
                  type="button"
                  aria-label="Remover foto"
                  onClick={() =>
                    setImages((previous) =>
                      previous.filter((item) => item !== image),
                    )
                  }
                  className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-ink/70 text-white"
                >
                  <LuX size={13} aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">
            Sem fotos ainda — o espaço mostra a tela cinza “ainda não tem
            imagem”.
          </p>
        )}
        {images.length < 8 && (
          <label className="mt-3 inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border-2 border-line bg-white px-4 text-sm font-extrabold text-ink transition hover:border-coral">
            <LuPlus size={15} aria-hidden="true" />
            {uploading ? "Enviando..." : "Adicionar fotos"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              disabled={uploading}
              onChange={(event) => void addPhotos(event.target.files)}
            />
          </label>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-coral-soft px-3.5 py-2.5 text-sm font-bold text-coral-dark"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex h-12 items-center justify-center rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Salvando..." : "Salvar alterações"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-12 items-center justify-center rounded-xl border-2 border-line bg-white px-6 text-sm font-extrabold text-ink"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

function DeleteListingDialog({
  listing,
  futureCount,
  onClose,
  onConfirm,
  onPauseInstead,
}: {
  listing: PetListing;
  futureCount: number;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  onPauseInstead: () => Promise<void>;
}) {
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const blocked = futureCount > 0;

  const run = async (action: () => Promise<void>) => {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (actionError) {
      setError(
        actionError instanceof Error
          ? actionError.message
          : "Não foi possível concluir. Tente de novo.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/45 pt-[env(safe-area-inset-top)] backdrop-blur-[2px] sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={`Excluir ${listing.title}`}
        className="w-full max-w-[480px] rounded-t-[28px] bg-white p-6 shadow-2xl sm:rounded-[28px]"
      >
        <span className="grid h-12 w-12 place-items-center rounded-full bg-coral-soft text-coral-dark">
          <LuTriangleAlert size={22} aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
          Excluir “{listing.title}”?
        </h2>

        {blocked ? (
          <>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Este espaço tem{" "}
              {futureCount === 1
                ? "1 reserva futura"
                : `${futureCount} reservas futuras`}{" "}
              e não pode ser excluído agora — apagar levaria a reserva do
              hóspede junto, sem aviso. Pause o espaço para ele sair do
              catálogo e exclua depois que a reserva terminar.
            </p>
            {error && (
              <p
                role="alert"
                className="mt-4 rounded-xl bg-coral-soft px-3.5 py-2.5 text-sm font-bold text-coral-dark"
              >
                {error}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              {!listing.paused && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void run(onPauseInstead)}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark disabled:opacity-60"
                >
                  <LuPause size={15} aria-hidden="true" />
                  Pausar espaço
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-12 items-center justify-center rounded-xl border-2 border-line bg-white px-6 text-sm font-extrabold text-ink"
              >
                Voltar
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              A exclusão é definitiva: o espaço sai do catálogo e os
              favoritos, avaliações e conversas ligados a ele também são
              apagados. Para confirmar, digite{" "}
              <strong className="text-ink">EXCLUIR</strong> abaixo.
            </p>
            <input
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              placeholder="EXCLUIR"
              aria-label="Digite EXCLUIR para confirmar"
              className={`${inputClass} mt-4`}
            />
            {error && (
              <p
                role="alert"
                className="mt-4 rounded-xl bg-coral-soft px-3.5 py-2.5 text-sm font-bold text-coral-dark"
              >
                {error}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={busy || typed.trim().toUpperCase() !== "EXCLUIR"}
                onClick={() => void run(onConfirm)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-coral-dark px-6 text-sm font-extrabold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LuTrash2 size={15} aria-hidden="true" />
                {busy ? "Excluindo..." : "Excluir definitivamente"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-12 items-center justify-center rounded-xl border-2 border-line bg-white px-6 text-sm font-extrabold text-ink"
              >
                Cancelar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default HostClient;
