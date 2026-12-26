"use client";

import { useEffect, useState } from "react";

/**
 * Preferências do aparelho (Configurações no Perfil): arrastar para
 * trocar de aba, sensibilidade do gesto e alto contraste (modo
 * escuro). Ficam no localStorage deste aparelho. O tema, enquanto a
 * pessoa nunca escolheu, segue o sistema; ao ligar/desligar o
 * interruptor a escolha dela passa a valer e fica guardada.
 */
export const PREFERENCES_KEY = "hospedapet:preferencias-v1";
const EVENT = "hospedapet:preferencias";

export type SwipeSensitivity = "normal" | "alta";
export type ThemeChoice = "claro" | "contraste";

export interface Preferences {
  swipeEnabled: boolean;
  swipeSensitivity: SwipeSensitivity;
  /** null = nunca escolheu: segue o sistema. */
  theme: ThemeChoice | null;
}

export const DEFAULT_PREFERENCES: Preferences = {
  swipeEnabled: true,
  swipeSensitivity: "alta",
  theme: null,
};

export function parsePreferences(raw: string | null): Preferences {
  if (!raw) return { ...DEFAULT_PREFERENCES };
  try {
    const parsed = JSON.parse(raw) as Partial<Preferences>;
    return {
      swipeEnabled: parsed.swipeEnabled !== false,
      swipeSensitivity:
        parsed.swipeSensitivity === "normal" ? "normal" : "alta",
      theme:
        parsed.theme === "claro" || parsed.theme === "contraste"
          ? parsed.theme
          : null,
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function readPreferences(): Preferences {
  try {
    return parsePreferences(window.localStorage.getItem(PREFERENCES_KEY));
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

/** Tema efetivo: escolha guardada ou, sem escolha, o do sistema. */
export function effectiveTheme(
  preferences: Preferences,
  systemDark: boolean,
): ThemeChoice {
  return preferences.theme ?? (systemDark ? "contraste" : "claro");
}

export function applyTheme(theme: ThemeChoice) {
  if (theme === "contraste") {
    document.documentElement.dataset.theme = "contraste";
  } else {
    delete document.documentElement.dataset.theme;
  }
  document.documentElement.style.colorScheme =
    theme === "contraste" ? "dark" : "light";
}

function systemPrefersDark(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

export function savePreferences(next: Preferences) {
  try {
    window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
  } catch {
    // Sem armazenamento, vale só nesta sessão.
  }
  applyTheme(effectiveTheme(next, systemPrefersDark()));
  window.dispatchEvent(new CustomEvent(EVENT));
}

/**
 * Script inline (antes da primeira pintura) para o tema guardado ou do
 * sistema já nascer aplicado, sem piscar claro -> escuro ao abrir.
 */
export const THEME_BOOT_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(
  PREFERENCES_KEY,
)})||"{}");var t=p.theme==="claro"||p.theme==="contraste"?p.theme:(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"contraste":"claro");if(t==="contraste"){document.documentElement.dataset.theme="contraste";document.documentElement.style.colorScheme="dark";}}catch(e){}})();`;

export function usePreferences() {
  const [preferences, setPreferences] =
    useState<Preferences>(DEFAULT_PREFERENCES);
  const [theme, setTheme] = useState<ThemeChoice>("claro");

  useEffect(() => {
    const sync = () => {
      const current = readPreferences();
      setPreferences(current);
      const effective = effectiveTheme(current, systemPrefersDark());
      setTheme(effective);
      applyTheme(effective);
    };
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    const media =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-color-scheme: dark)")
        : null;
    media?.addEventListener?.("change", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
      media?.removeEventListener?.("change", sync);
    };
  }, []);

  const update = (patch: Partial<Preferences>) => {
    const next = { ...readPreferences(), ...patch };
    savePreferences(next);
    setPreferences(next);
    setTheme(effectiveTheme(next, systemPrefersDark()));
  };

  return { preferences, theme, update };
}
