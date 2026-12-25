"use client";

import { useEffect, useState } from "react";
import { LuPawPrint, LuX } from "react-icons/lu";
import toast from "react-hot-toast";

import { useDemo } from "./DemoProvider";
import type { PetListing } from "./data";
import { formatReviewDate } from "./format";

interface ReviewModalProps {
  listing: PetListing;
  open: boolean;
  onClose: () => void;
}

const ReviewModal: React.FC<ReviewModalProps> = ({ listing, open, onClose }) => {
  if (!open) {
    return null;
  }

  return <ReviewDialog listing={listing} onClose={onClose} />;
};

const ReviewDialog: React.FC<{ listing: PetListing; onClose: () => void }> = ({
  listing,
  onClose,
}) => {
  const { addReview, pets, user } = useDemo();
  const [rating, setRating] = useState(5);
  const [petName, setPetName] = useState(() =>
    pets[0] ? `${pets[0].name}, ${pets[0].breed ?? pets[0].age}` : "",
  );
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const publish = async () => {
    if (saving) return;
    if (text.trim().length < 15) {
      setError("Conte um pouco mais sobre a experiência (mínimo de 15 letras).");
      return;
    }

    setSaving(true);
    try {
      await addReview(listing.id, {
        author: user?.name ?? "Você",
      pet: petName.trim() || "Seu pet",
      rating,
        date: formatReviewDate(new Date()),
        text: text.trim(),
      });
      toast.success("Avaliação publicada. Obrigado por contar como foi!");
      onClose();
    } catch {
      setError("Não foi possível publicar agora. Tente de novo.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/45 p-0 pt-[env(safe-area-inset-top)] backdrop-blur-[2px] sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Avaliar ${listing.title}`}
        className="flex max-h-[92vh] w-full max-w-[540px] flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <div>
            <p className="font-display text-xl font-semibold tracking-[-0.02em] text-ink">
              Como foi a experiência?
            </p>
            <p className="text-xs text-muted">{listing.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar avaliação"
            className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-sand hover:text-ink"
          >
            <LuX size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          <div>
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
              Sua nota (patinhas)
            </p>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`${value} ${value === 1 ? "patinha" : "patinhas"}`}
                  aria-pressed={rating === value}
                  className={`grid h-11 w-11 place-items-center rounded-full border-2 transition ${
                    value <= rating
                      ? "border-sun bg-sun/25 text-[#c98a12]"
                      : "border-line text-muted hover:border-ink/25"
                  }`}
                >
                  <LuPawPrint
                    size={20}
                    fill={value <= rating ? "currentColor" : "none"}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="review-pet"
              className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted"
            >
              Quem se hospedou?
            </label>
            <input
              id="review-pet"
              value={petName}
              onChange={(event) => setPetName(event.target.value)}
              placeholder="Ex.: Luna, gata SRD de 4 anos"
              className="w-full rounded-xl border-2 border-line bg-white px-4 py-3 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/70 focus:border-coral"
            />
          </div>

          <div>
            <label
              htmlFor="review-text"
              className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted"
            >
              Sua avaliação
            </label>
            <textarea
              id="review-text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={5}
              maxLength={600}
              placeholder="Conte como o anfitrião cuidou do seu pet, como foi a comunicação e se faria de novo."
              className="w-full resize-none rounded-xl border-2 border-line bg-white px-4 py-3 text-sm font-semibold leading-relaxed text-ink outline-none transition placeholder:font-normal placeholder:text-muted/70 focus:border-coral"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-coral-soft px-3.5 py-2.5 text-sm font-bold text-coral-dark"
            >
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-line px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-xl px-5 text-sm font-extrabold text-ink transition hover:bg-sand"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => void publish()}
            disabled={saving}
            className="inline-flex h-12 items-center justify-center rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark disabled:opacity-60"
          >
            {saving ? "Publicando..." : "Publicar avaliação"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;
