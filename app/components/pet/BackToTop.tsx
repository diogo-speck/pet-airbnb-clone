"use client";

import { useEffect, useState } from "react";
import { LuArrowUp } from "react-icons/lu";

/**
 * Floating shortcut back to the top on long pages. It only appears after
 * the visitor has scrolled a good way down, so it never competes with the
 * hero or the booking card.
 */
export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <button
      type="button"
      aria-label="Pulo do gato: voltar ao topo"
      title="Pulo do gato: voltar ao topo"
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
        })
      }
      className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-5 lg:bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-3.5 text-cream shadow-[0_10px_28px_rgba(34,48,42,0.28)] transition hover:bg-moss-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral sm:right-8"
    >
      <LuArrowUp size={18} strokeWidth={2.4} aria-hidden="true" />
      <span className="hidden text-xs font-extrabold sm:inline">Pulo do gato</span>
    </button>
  );
}
