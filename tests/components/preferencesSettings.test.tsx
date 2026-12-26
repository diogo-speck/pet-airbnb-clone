import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Settings from "@/app/components/pet/Settings";
import SwipeTabs, { decideSwipe } from "@/app/components/pet/SwipeTabs";
import {
  effectiveTheme,
  parsePreferences,
  PREFERENCES_KEY,
  readPreferences,
} from "@/app/components/pet/preferences";
import { navigationState, routerMock } from "../helpers/mocks";

vi.mock("@/app/components/pet/DemoProvider", () => ({
  useDemo: () => ({ user: null }),
}));

function setSystemDark(dark: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: (query: string) => ({
      matches: dark && query.includes("dark"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });
}

beforeEach(() => {
  window.localStorage.clear();
  delete document.documentElement.dataset.theme;
  navigationState.pathname = "/";
  routerMock.push.mockClear();
  Object.defineProperty(window, "innerWidth", {
    value: 390,
    configurable: true,
  });
  setSystemDark(false);
});

describe("decideSwipe (mais sensível)", () => {
  it("arrasto curto de 40px já troca na sensibilidade alta", () => {
    expect(decideSwipe(-40, 6, 300, "alta")).toBe("left");
    expect(decideSwipe(40, 6, 300, "alta")).toBe("right");
    // Antes precisava de 72px; no normal, 40px devagar não troca.
    expect(decideSwipe(-40, 6, 400, "normal")).toBeNull();
  });

  it("flick curto e rápido troca mesmo abaixo da distância", () => {
    expect(decideSwipe(-20, 4, 60, "alta")).toBe("left");
    expect(decideSwipe(-28, 4, 70, "normal")).toBe("left");
    // Curto e devagar não é flick.
    expect(decideSwipe(-20, 4, 400, "alta")).toBeNull();
  });

  it("rolagem vertical e gesto lento demais não trocam", () => {
    expect(decideSwipe(-90, 120, 300, "alta")).toBeNull();
    expect(decideSwipe(-40, 40, 300, "alta")).toBeNull();
    expect(decideSwipe(-120, 5, 900, "alta")).toBeNull();
  });
});

describe("preferências persistidas", () => {
  it("padrão: swipe ligado, sensibilidade alta, tema segue o sistema", () => {
    const prefs = parsePreferences(null);
    expect(prefs.swipeEnabled).toBe(true);
    expect(prefs.swipeSensitivity).toBe("alta");
    expect(prefs.theme).toBeNull();
    expect(effectiveTheme(prefs, true)).toBe("contraste");
    expect(effectiveTheme(prefs, false)).toBe("claro");
    expect(effectiveTheme({ ...prefs, theme: "claro" }, true)).toBe("claro");
  });

  it("valor guardado inválido volta ao padrão sem quebrar", () => {
    expect(parsePreferences("{oops").swipeEnabled).toBe(true);
    expect(parsePreferences('{"theme":"roxo"}').theme).toBeNull();
  });
});

describe("Configurações no Perfil", () => {
  it("interruptor do swipe desliga de verdade e persiste", async () => {
    render(
      <>
        <Settings />
        <SwipeTabs>
          <p>conteúdo</p>
        </SwipeTabs>
      </>,
    );
    const toggle = screen.getByRole("switch", {
      name: "Arrastar para trocar de aba",
    });
    expect(toggle).toHaveAttribute("aria-checked", "true");

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(readPreferences().swipeEnabled).toBe(false);
    expect(
      JSON.parse(window.localStorage.getItem(PREFERENCES_KEY) ?? "{}")
        .swipeEnabled,
    ).toBe(false);

    // Desligado: arrastar não troca de aba.
    fireEvent.touchStart(screen.getByText("conteúdo"), {
      touches: [{ clientX: 320, clientY: 300 }],
    });
    fireEvent.touchEnd(screen.getByText("conteúdo"), {
      changedTouches: [{ clientX: 120, clientY: 305 }],
    });
    expect(routerMock.push).not.toHaveBeenCalled();

    // Ligando de novo, o arrasto curto (sensível) troca.
    await userEvent.click(toggle);
    fireEvent.touchStart(screen.getByText("conteúdo"), {
      touches: [{ clientX: 320, clientY: 300 }],
    });
    fireEvent.touchEnd(screen.getByText("conteúdo"), {
      changedTouches: [{ clientX: 280, clientY: 304 }],
    });
    expect(routerMock.push).toHaveBeenCalledWith("/favoritos");
  });

  it("sensibilidade normal/alta persiste", async () => {
    render(<Settings />);
    const alta = screen.getByRole("radio", { name: "Alta" });
    const normal = screen.getByRole("radio", { name: "Normal" });
    expect(alta).toHaveAttribute("aria-checked", "true");
    await userEvent.click(normal);
    expect(normal).toHaveAttribute("aria-checked", "true");
    expect(readPreferences().swipeSensitivity).toBe("normal");
  });

  it("alto contraste liga/desliga no interruptor, aplica e persiste", async () => {
    render(<Settings />);
    const toggle = screen.getByRole("switch", {
      name: "Alto contraste (modo escuro)",
    });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(document.documentElement.dataset.theme).toBeUndefined();

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
    expect(document.documentElement.dataset.theme).toBe("contraste");
    expect(readPreferences().theme).toBe("contraste");

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(readPreferences().theme).toBe("claro");
  });

  it("sem escolha guardada, o interruptor reflete o tema do sistema", () => {
    setSystemDark(true);
    render(<Settings />);
    expect(
      screen.getByRole("switch", { name: "Alto contraste (modo escuro)" }),
    ).toHaveAttribute("aria-checked", "true");
    expect(document.documentElement.dataset.theme).toBe("contraste");
  });
});

describe("swipe nas 5 abas (pathname do APK com barra final)", () => {
  it("tabIndexForPathname casa com e sem barra final", async () => {
    const { tabIndexForPathname } = await import(
      "@/app/components/pet/SwipeTabs"
    );
    expect(tabIndexForPathname("/")).toBe(0);
    expect(tabIndexForPathname("/favoritos")).toBe(1);
    expect(tabIndexForPathname("/favoritos/")).toBe(1);
    expect(tabIndexForPathname("/reservas/")).toBe(2);
    expect(tabIndexForPathname("/mensagens/")).toBe(3);
    expect(tabIndexForPathname("/perfil/")).toBe(4);
    expect(tabIndexForPathname("/mensagens/index.html")).toBe(3);
    expect(tabIndexForPathname("/anfitriao/")).toBe(-1);
    expect(tabIndexForPathname("/listings/treino/")).toBe(-1);
  });

  it.each([
    ["/", "left", "/favoritos"],
    ["/favoritos/", "left", "/reservas"],
    ["/reservas/", "left", "/mensagens"],
    ["/mensagens/", "left", "/perfil"],
    ["/perfil/", "right", "/mensagens"],
    ["/mensagens/", "right", "/reservas"],
    ["/reservas/", "right", "/favoritos"],
    ["/favoritos/", "right", "/"],
  ])("de %s arrastando para %s vai para %s", (pathname, dir, expected) => {
    navigationState.pathname = pathname;
    render(
      <SwipeTabs>
        <p>conteúdo</p>
      </SwipeTabs>,
    );
    const from = dir === "left" ? 320 : 80;
    const to = dir === "left" ? 200 : 200;
    fireEvent.touchStart(screen.getByText("conteúdo"), {
      touches: [{ clientX: from, clientY: 300 }],
    });
    fireEvent.touchEnd(screen.getByText("conteúdo"), {
      changedTouches: [{ clientX: to, clientY: 304 }],
    });
    // Perfil sem login abre o modal de entrar em vez de navegar.
    if (expected === "/perfil") {
      expect(routerMock.push).not.toHaveBeenCalledWith("/perfil");
    } else {
      expect(routerMock.push).toHaveBeenCalledWith(expected);
    }
  });

  it("gesto começando sobre card/link troca de aba e suprime o clique", () => {
    navigationState.pathname = "/favoritos/";
    const onCardClick = vi.fn();
    render(
      <SwipeTabs>
        <a href="#card" onClick={onCardClick}>
          card do espaço
        </a>
      </SwipeTabs>,
    );
    const card = screen.getByText("card do espaço");
    fireEvent.touchStart(card, { touches: [{ clientX: 320, clientY: 300 }] });
    fireEvent.touchEnd(card, {
      changedTouches: [{ clientX: 200, clientY: 304 }],
    });
    expect(routerMock.push).toHaveBeenCalledWith("/reservas");
    fireEvent.click(card);
    expect(onCardClick).not.toHaveBeenCalled();
  });

  it("toque parado sobre o card continua clicando", () => {
    navigationState.pathname = "/favoritos/";
    const onCardClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    render(
      <SwipeTabs>
        <a href="#card" onClick={onCardClick}>
          card parado
        </a>
      </SwipeTabs>,
    );
    const card = screen.getByText("card parado");
    fireEvent.touchStart(card, { touches: [{ clientX: 320, clientY: 300 }] });
    fireEvent.touchEnd(card, {
      changedTouches: [{ clientX: 322, clientY: 301 }],
    });
    expect(routerMock.push).not.toHaveBeenCalled();
    fireEvent.click(card);
    expect(onCardClick).toHaveBeenCalled();
  });

  it("Configurações mostram a versão do app", () => {
    render(<Settings />);
    expect(screen.getByText(/HospedaPet versão 1\.16/)).toBeInTheDocument();
    expect(document.getElementById("configuracoes")).not.toBeNull();
  });
});
