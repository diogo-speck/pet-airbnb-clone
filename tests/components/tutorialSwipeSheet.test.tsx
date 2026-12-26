import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import SwipeTabs from "@/app/components/pet/SwipeTabs";
import Tutorial, { TUTORIAL_KEY } from "@/app/components/pet/Tutorial";
import { useListingSheet, useTutorial } from "@/app/hooks/usePetUI";
import { navigationState, routerMock } from "../helpers/mocks";

const demo = vi.hoisted(() => ({
  user: null as null | { isGuest?: boolean },
}));

vi.mock("@/app/components/pet/DemoProvider", () => ({
  useDemo: () => demo,
}));

beforeEach(() => {
  window.localStorage.clear();
  demo.user = null;
  navigationState.pathname = "/";
  routerMock.push.mockClear();
  useTutorial.setState({ isOpen: false });
  useListingSheet.setState({ listingId: null });
  Object.defineProperty(window, "innerWidth", {
    value: 390,
    configurable: true,
  });
  // Sem animação nos testes: a troca de aba é direta (a camada de
  // transição tem teste próprio em preferencesSettings).
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: (query: string) => ({
      matches: query.includes("reduced-motion"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });
});

describe("Tutorial de primeira abertura", () => {
  it("aparece para quem é novo, avança, volta e pular não reaparece", async () => {
    vi.useFakeTimers();
    render(<Tutorial />);
    act(() => {
      vi.advanceTimersByTime(700);
    });
    vi.useRealTimers();

    expect(
      screen.getByRole("dialog", { name: /Bem-vindo ao HospedaPet/ }),
    ).toBeInTheDocument();
    expect(screen.getByText("Passo 1 de 5")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Avançar" }));
    expect(screen.getByText("Passo 2 de 5")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Voltar" }));
    expect(screen.getByText("Passo 1 de 5")).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: /Pular tutorial/ }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(window.localStorage.getItem(TUTORIAL_KEY)).toBe("visto");
  });

  it("não interrompe quem já usava o app", () => {
    window.localStorage.setItem(
      "hospedapet-demo-v1",
      JSON.stringify({ user: { id: "1" }, favorites: ["a"] }),
    );
    vi.useFakeTimers();
    render(<Tutorial />);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    vi.useRealTimers();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(window.localStorage.getItem(TUTORIAL_KEY)).toBe("visto");
  });

  it("reabre pelo perfil e conclui no último passo", async () => {
    window.localStorage.setItem(TUTORIAL_KEY, "visto");
    render(<Tutorial />);
    act(() => useTutorial.getState().open());
    for (let i = 0; i < 4; i += 1) {
      await userEvent.click(screen.getByRole("button", { name: "Avançar" }));
    }
    expect(screen.getByText("Passo 5 de 5")).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Começar a usar" }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

function swipe(
  el: HTMLElement,
  fromX: number,
  toX: number,
  fromY = 300,
  toY = 305,
) {
  fireEvent.touchStart(el, {
    touches: [{ clientX: fromX, clientY: fromY }],
  });
  fireEvent.touchEnd(el, {
    changedTouches: [{ clientX: toX, clientY: toY }],
  });
}

describe("Swipe entre abas", () => {
  it("arrastar para a esquerda avança na ordem da barra e anuncia", () => {
    render(
      <SwipeTabs>
        <p>conteúdo</p>
      </SwipeTabs>,
    );
    swipe(screen.getByText("conteúdo"), 320, 120);
    expect(routerMock.push).toHaveBeenCalledWith("/favoritos");
    expect(screen.getByText("Favoritos")).toBeInTheDocument();
  });

  it("arrastar para a direita volta; na primeira aba não sai do lugar", () => {
    navigationState.pathname = "/reservas";
    const { rerender } = render(
      <SwipeTabs>
        <p>conteúdo</p>
      </SwipeTabs>,
    );
    swipe(screen.getByText("conteúdo"), 80, 300);
    expect(routerMock.push).toHaveBeenCalledWith("/favoritos");

    routerMock.push.mockClear();
    navigationState.pathname = "/";
    rerender(
      <SwipeTabs>
        <p>conteúdo</p>
      </SwipeTabs>,
    );
    swipe(screen.getByText("conteúdo"), 80, 300);
    expect(routerMock.push).not.toHaveBeenCalled();
  });

  it("arrasto sobre botão troca de aba sem clicar; rolagem vertical não troca", () => {
    // Nas abas de lista quase tudo é card/botão: descartar o gesto
    // neles matava o swipe (bug de 26/12/2026). Agora o arrasto
    // horizontal troca e o clique seguinte é suprimido.
    const onClick = vi.fn();
    render(
      <SwipeTabs>
        <button type="button" onClick={onClick}>
          Reservar
        </button>
        <p>conteúdo</p>
      </SwipeTabs>,
    );
    const button = screen.getByRole("button", { name: "Reservar" });
    swipe(button, 320, 120);
    expect(routerMock.push).toHaveBeenCalledWith("/favoritos");
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();

    routerMock.push.mockClear();
    swipe(screen.getByText("conteúdo"), 320, 300, 200, 420);
    expect(routerMock.push).not.toHaveBeenCalled();
  });

  it("visitante arrastando até o Perfil abre o login, sem tela morta", () => {
    navigationState.pathname = "/mensagens";
    render(
      <SwipeTabs>
        <p>conteúdo</p>
      </SwipeTabs>,
    );
    swipe(screen.getByText("conteúdo"), 320, 120);
    expect(routerMock.push).not.toHaveBeenCalledWith("/perfil");
  });
});

describe("Folha do anúncio", () => {
  it("abre e fecha pelo estado global, mantendo a rota direta", () => {
    act(() => useListingSheet.getState().open("treino-rio-botafogo"));
    expect(useListingSheet.getState().listingId).toBe("treino-rio-botafogo");
    act(() => useListingSheet.getState().close());
    expect(useListingSheet.getState().listingId).toBeNull();
  });
});
