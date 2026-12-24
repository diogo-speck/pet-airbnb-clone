"use client";

import { LuHeart } from "react-icons/lu";
import toast from "react-hot-toast";

import { useDemo } from "./DemoProvider";

interface HeartButtonProps {
  listingId: string;
  listingTitle?: string;
  className?: string;
  size?: number;
}

const HeartButton: React.FC<HeartButtonProps> = ({
  listingId,
  listingTitle,
  className = "",
  size = 19,
}) => {
  const { isFavorite, toggleFavorite } = useDemo();
  const active = isFavorite(listingId);

  return (
    <button
      type="button"
      aria-label={
        active
          ? `Remover ${listingTitle ?? "espaço"} dos favoritos`
          : `Salvar ${listingTitle ?? "espaço"} nos favoritos`
      }
      aria-pressed={active}
      onClick={async (event) => {
        event.preventDefault();
        event.stopPropagation();
        try {
          const added = await toggleFavorite(listingId);
          toast.success(
            added ? "Salvo nos seus favoritos." : "Removido dos favoritos.",
          );
        } catch {
          // O provider já avisou o erro e reverteu o coração.
        }
      }}
      className={`grid h-10 w-10 place-items-center rounded-full border border-white/70 bg-white/90 backdrop-blur transition hover:scale-105 hover:bg-white active:scale-95 ${
        active ? "text-coral" : "text-ink"
      } ${className}`}
    >
      <LuHeart
        size={size}
        strokeWidth={2.2}
        fill={active ? "currentColor" : "none"}
        aria-hidden="true"
      />
    </button>
  );
};

export default HeartButton;
