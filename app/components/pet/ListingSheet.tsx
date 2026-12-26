"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { LuX } from "react-icons/lu";

import { useListingSheet } from "@/app/hooks/usePetUI";
import PetListingClient from "@/app/listings/[listingId]/PetListingClient";
import { useFocusTrap } from "./useFocusTrap";

/**
 * Detalhe do anúncio como folha sobreposta: abrir um card da lista
 * não troca de página, não perde a rolagem nem a busca, e o voltar
 * (botão, Esc ou gesto/botão voltar do aparelho via histórico)
 * fecha a folha. A rota /listings/<slug> segue funcionando para
 * link compartilhado — ela renderiza o mesmo componente.
 */
export default function ListingSheet() {
  const listingId = useListingSheet((state) => state.listingId);
  const close = useListingSheet((state) => state.close);
  const open = listingId !== null;
  const pathname = usePathname();
  const openedAtPath = useRef<string | null>(null);
  // Navegar de dentro da folha (reservar, conversar) fecha a folha:
  // ela nunca fica por cima da página nova.
  useEffect(() => {
    if (open && openedAtPath.current === null) {
      openedAtPath.current = pathname;
    } else if (open && pathname !== openedAtPath.current) {
      openedAtPath.current = null;
      close();
    } else if (!open) {
      openedAtPath.current = null;
    }
  }, [open, pathname, close]);
  const trapRef = useFocusTrap<HTMLDivElement>(open);

  const closeWithHistory = useCallback(() => {
    // Se a folha empilhou uma entrada no histórico, voltar fecha e
    // mantém o histórico limpo; senão fecha direto.
    if (
      typeof window !== "undefined" &&
      (window.history.state as { hospedapetSheet?: boolean } | null)
        ?.hospedapetSheet
    ) {
      window.history.back();
    } else {
      close();
    }
  }, [close]);

  useEffect(() => {
    if (!open) return;
    window.history.pushState({ hospedapetSheet: true }, "");
    const onPopState = () => close();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeWithHistory();
    };
    window.addEventListener("popstate", onPopState);
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, close, closeWithHistory]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeWithHistory();
      }}
    >
      <div
        ref={trapRef}
        role="dialog"
        aria-modal="true"
        aria-label="Detalhes do espaço"
        tabIndex={-1}
        className="sheet-in absolute inset-x-0 bottom-0 top-[calc(0.75rem+env(safe-area-inset-top))] overflow-y-auto rounded-t-[28px] bg-cream shadow-2xl outline-none sm:inset-x-4 lg:inset-x-auto lg:left-1/2 lg:w-[min(1080px,94vw)] lg:-translate-x-1/2"
      >
        <button
          type="button"
          onClick={closeWithHistory}
          aria-label="Fechar detalhes e voltar para a lista"
          className="sticky left-[calc(100%-3.5rem)] top-3 z-20 grid h-11 w-11 place-items-center rounded-full bg-white text-ink shadow-lg ring-1 ring-line transition hover:bg-sand"
        >
          <LuX size={20} aria-hidden="true" />
        </button>
        <div className="-mt-11 pb-[calc(2rem+env(safe-area-inset-bottom))]">
          <PetListingClient listingId={listingId} />
        </div>
      </div>
    </div>
  );
}
