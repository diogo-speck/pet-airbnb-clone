"use client";

import Link from "next/link";
import { useState } from "react";
import {
  LuArrowRight,
  LuBird,
  LuCat,
  LuCheck,
  LuDog,
  LuPawPrint,
  LuPencil,
  LuPlus,
  LuTrash2,
  LuX,
} from "react-icons/lu";
import toast from "react-hot-toast";

import {
  useDemo,
  type StoredPet,
} from "@/app/components/pet/DemoProvider";
import {
  SIZE_LABEL,
  type PetSizeId,
  type SpeciesId,
} from "@/app/components/pet/data";
import { PhotoPicker, SafePhoto } from "@/app/components/pet/Photo";
import useScrollToTop from "@/app/hooks/useScrollToTop";

interface PetForm {
  image: string | null;
  name: string;
  species: SpeciesId;
  size: PetSizeId;
  age: string;
  breed: string;
  notes: string;
}

const EMPTY_FORM: PetForm = {
  image: null,
  name: "",
  species: "caes",
  size: "medio",
  age: "",
  breed: "",
  notes: "",
};

const inputClass =
  "w-full rounded-xl border-2 border-line bg-white px-4 py-3 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/70 focus:border-coral";
const labelClass =
  "mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted";

const PetsClient = () => {
  useScrollToTop();
  const { pets, trips, addPet, updatePet, removePet, ready, uploadPhoto, user } = useDemo();
  const [photoBusy, setPhotoBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<PetForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setError("");
    setFormOpen(true);
  };

  const openEdit = (pet: StoredPet) => {
    setForm({
      image: pet.image ?? null,
      name: pet.name,
      species: pet.species,
      size: pet.size,
      age: pet.age,
      breed: pet.breed ?? "",
      notes: pet.notes ?? "",
    });
    setEditingId(pet.id);
    setError("");
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setError("");
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const name = form.name.trim();

    if (name.length < 2) {
      setError("Dê um nome para o seu pet.");
      return;
    }

    const payload = {
      image: form.image,
      name,
      species: form.species,
      size: form.size,
      age: form.age.trim() || "idade não informada",
      breed: form.breed.trim() || undefined,
      notes: form.notes.trim() || undefined,
    };

    if (saving) return;
    setSaving(true);
    try {
      if (editingId) {
        await updatePet(editingId, payload);
        toast.success(`${name} foi atualizado.`);
      } else {
        await addPet(payload);
        toast.success(`${name} entrou na sua matilha.`);
      }
      closeForm();
    } catch {
      setError("Não foi possível salvar agora. Tente de novo — o formulário continua aqui.");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (pet: StoredPet) => {
    try {
      await removePet(pet.id);
      setConfirmDelete(null);
      toast.success(`${pet.name} saiu da sua matilha.`);
    } catch {
      // Provider já avisou; mantém a confirmação para tentar de novo.
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1160px] px-5 pb-4 pt-8 sm:px-8 md:pt-12 lg:px-10">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
            Perfil do tutor
          </p>
          <h1 className="mt-2 font-display text-[38px] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[46px]">
            Carteirinha dos pets
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            Conte sobre cada pet para ajudar os anfitriões a entenderem a
            rotina, o porte e os cuidados especiais antes da reserva. Vale para
            cães, gatos e pets exóticos.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-coral px-5 py-3 text-sm font-extrabold text-white transition hover:bg-coral-dark sm:self-auto"
        >
          <LuPlus size={16} strokeWidth={2.6} aria-hidden="true" />
          Adicionar à matilha
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={(event) => void save(event)}
          className="mt-8 rounded-[28px] border border-line bg-white p-5 shadow-[0_12px_34px_rgba(34,48,42,0.07)] sm:p-7"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-ink">
              {editingId ? "Editar pet" : "Novo pet"}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Fechar formulário"
              className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-sand hover:text-ink"
            >
              <LuX size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="mt-5">
            <p className={labelClass}>Foto do pet (opcional)</p>
            <PhotoPicker
              busy={photoBusy}
              src={form.image}
              label="Foto do pet"
              onPick={async (file) => {
                if (!user || user.isGuest) {
                  toast.error("Entre na sua conta para enviar a foto do pet.");
                  return;
                }
                setPhotoBusy(true);
                try {
                  const url = await uploadPhoto("pet", file);
                  setForm((current) => ({ ...current, image: url }));
                  toast.success("Foto enviada. Salve o pet para guardar.");
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "Não foi possível enviar a foto.");
                } finally {
                  setPhotoBusy(false);
                }
              }}
              onRemove={() => setForm((current) => ({ ...current, image: null }))}
            />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="pet-name" className={labelClass}>
                Nome
              </label>
              <input
                id="pet-name"
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
                placeholder="Ex.: Luna"
                maxLength={40}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pet-species" className={labelClass}>
                Espécie
              </label>
              <select
                id="pet-species"
                value={form.species}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    species: event.target.value as SpeciesId,
                  }))
                }
                className={`${inputClass} appearance-none`}
              >
                <option value="caes">Cão</option>
                <option value="gatos">Gato</option>
                <option value="exoticos">Exótico (ave, roedor, réptil)</option>
              </select>
            </div>

            <div>
              <label htmlFor="pet-size" className={labelClass}>
                Porte
              </label>
              <select
                id="pet-size"
                value={form.size}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    size: event.target.value as PetSizeId,
                  }))
                }
                className={`${inputClass} appearance-none`}
              >
                <option value="pequeno">Pequeno</option>
                <option value="medio">Médio</option>
                <option value="grande">Grande</option>
              </select>
            </div>

            <div>
              <label htmlFor="pet-age" className={labelClass}>
                Idade
              </label>
              <input
                id="pet-age"
                value={form.age}
                onChange={(event) =>
                  setForm((current) => ({ ...current, age: event.target.value }))
                }
                placeholder="Ex.: 4 anos"
                maxLength={30}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pet-breed" className={labelClass}>
                Raça (opcional)
              </label>
              <input
                id="pet-breed"
                value={form.breed}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    breed: event.target.value,
                  }))
                }
                placeholder={
                  form.species === "exoticos"
                    ? "Ex.: calopsita, gecko, chinchila"
                    : "Ex.: SRD, golden, shih tzu"
                }
                maxLength={40}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label htmlFor="pet-notes" className={labelClass}>
                Rotina, manias e cuidados (opcional)
              </label>
              <textarea
                id="pet-notes"
                value={form.notes}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    notes: event.target.value,
                  }))
                }
                rows={3}
                maxLength={600}
                placeholder="Remédios, alimentação, medo de trovão, se gosta de outros animais..."
                className={`${inputClass} resize-none leading-relaxed`}
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-coral-soft px-3.5 py-2.5 text-sm font-bold text-coral-dark"
            >
              {error}
            </p>
          )}

          <div className="mt-6 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={closeForm}
              className="h-12 rounded-xl px-5 text-sm font-extrabold text-ink transition hover:bg-sand"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark disabled:opacity-60"
            >
              <LuCheck size={16} strokeWidth={2.6} aria-hidden="true" />
              {saving ? "Salvando..." : editingId ? "Salvar alterações" : "Salvar pet"}
            </button>
          </div>
        </form>
      )}

      {!ready ? (
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-[220px] animate-pulse rounded-[28px] border border-line bg-sand/60"
            />
          ))}
        </div>
      ) : pets.length === 0 ? (
        <div className="mt-9 rounded-[2rem] border border-line bg-white px-6 py-14 text-center sm:px-10">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-coral-soft text-coral-dark">
            <LuPawPrint size={28} aria-hidden="true" />
          </span>
          <h2 className="mt-5 font-display text-[32px] font-semibold tracking-[-0.02em] text-ink">
            Coloque o primeiro pet na matilha
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            Com o perfil do seu pet, fica mais fácil escolher um anfitrião que
            aceita o porte, a espécie e a rotina dele.
          </p>
          <button
            type="button"
            onClick={openAdd}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3 text-sm font-extrabold text-white transition hover:bg-coral-dark"
          >
            <LuPlus size={16} aria-hidden="true" />
            Adicionar à matilha
          </button>
        </div>
      ) : (
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pets.map((pet) => {
            const SpeciesIcon =
              pet.species === "gatos"
                ? LuCat
                : pet.species === "exoticos"
                  ? LuBird
                  : LuDog;
            const speciesLabel =
              pet.species === "gatos"
                ? "Gato"
                : pet.species === "exoticos"
                  ? "Exótico"
                  : "Cão";

            return (
              <article
                key={pet.id}
                className="flex flex-col rounded-[28px] border border-line bg-white p-5 shadow-[0_10px_30px_rgba(34,48,42,0.06)]"
              >
                <div className="flex items-start gap-3.5">
                  <span className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-2xl">
                    <SafePhoto src={pet.image} alt={`Foto de ${pet.name}`} sizes="56px" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-display text-[25px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                      {pet.name}
                    </h2>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-bold text-muted">
                      <SpeciesIcon size={14} aria-hidden="true" />
                      {speciesLabel} ·{" "}
                      {SIZE_LABEL[pet.size]} · {pet.age}
                      {pet.breed ? ` · ${pet.breed}` : ""}
                    </p>
                  </div>
                </div>

                <p className="mt-4 flex-1 text-sm leading-relaxed text-muted">
                  {pet.notes ??
                    "Sem observações de rotina. Você pode editar o perfil para contar mais sobre os cuidados."}
                </p>

                {(() => {
                  const reports = trips
                    .filter(
                      (trip) =>
                        trip.reportNotes &&
                        (trip.petIds ?? []).includes(pet.id),
                    )
                    .map((trip) => trip.reportNotes as string);

                  if (reports.length === 0) {
                    return null;
                  }

                  return (
                    <div className="mt-3 rounded-2xl bg-sage/50 px-3.5 py-3">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-moss-dark">
                        Manual vivo
                      </p>
                      <p className="mt-1 text-xs font-semibold leading-relaxed text-moss-dark">
                        {reports.join(" ")}
                      </p>
                    </div>
                  );
                })()}

                {confirmDelete === pet.id ? (
                  <div className="mt-5 flex items-center justify-end gap-2 border-t border-line pt-4">
                    <span className="mr-auto text-xs font-bold text-muted">
                      Remover mesmo?
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(null)}
                      className="inline-flex h-9 items-center rounded-full border border-line px-4 text-xs font-extrabold text-ink transition hover:border-ink/30"
                    >
                      Manter
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDelete(pet)}
                      className="inline-flex h-9 items-center rounded-full bg-coral px-4 text-xs font-extrabold text-white transition hover:bg-coral-dark"
                    >
                      Remover
                    </button>
                  </div>
                ) : (
                  <div className="mt-5 flex items-center justify-end gap-1.5 border-t border-line pt-4">
                    <button
                      type="button"
                      onClick={() => openEdit(pet)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-4 text-xs font-extrabold text-ink transition hover:border-ink/30"
                    >
                      <LuPencil size={13} aria-hidden="true" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(pet.id)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-extrabold text-coral-dark transition hover:bg-coral-soft"
                    >
                      <LuTrash2 size={13} aria-hidden="true" />
                      Remover
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-[28px] border border-line bg-sand/60 px-6 py-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-[24px] font-semibold tracking-[-0.02em] text-ink">
            Pronto para encontrar um anfitrião?
          </p>
          <p className="mt-1 text-sm text-muted">
            Use os filtros Toca Sênior, Exóticos, Santuário 1x1 e aplicação de
            medicação na busca.
          </p>
        </div>
        <Link
          href="/#resultados"
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-ink/15 bg-white px-5 py-3 text-sm font-extrabold text-ink transition hover:border-ink/35"
        >
          Explorar tocas
          <LuArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
};

export default PetsClient;
