import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import MobileBottomNav from "@/app/components/pet/MobileBottomNav";
import { useAuthModal } from "@/app/hooks/usePetUI";
import { navigationState } from "../helpers/mocks";

const demo = vi.hoisted(() => ({
  favorites: [] as string[],
  conversations: [] as { unread: number }[],
  user: null as null | { isGuest?: boolean },
  myListings: [] as unknown[],
}));

vi.mock("@/app/components/pet/DemoProvider", () => ({
  useDemo: () => demo,
}));

beforeEach(() => {
  demo.favorites = [];
  demo.conversations = [];
  demo.user = null;
  demo.myListings = [];
  navigationState.pathname = "/";
  useAuthModal.setState({ isOpen: false });
});

describe("MobileBottomNav", () => {
  it("mostra as 5 áreas e Entrar para visitante, abrindo o login", async () => {
    render(<MobileBottomNav />);

    expect(screen.getByRole("link", { name: /Início/ })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: /Favoritos/ })).toHaveAttribute(
      "href",
      "/favoritos",
    );
    expect(screen.getByRole("link", { name: /Reservas/ })).toHaveAttribute(
      "href",
      "/reservas",
    );
    expect(screen.getByRole("link", { name: /Mensagens/ })).toHaveAttribute(
      "href",
      "/mensagens",
    );

    await userEvent.click(screen.getByRole("button", { name: /Entrar/ }));
    expect(useAuthModal.getState().isOpen).toBe(true);
  });

  it("logado vê Perfil, selos de favoritos/mensagens e a página atual", () => {
    demo.user = { isGuest: false };
    demo.favorites = ["a", "b", "c"];
    demo.conversations = [{ unread: 2 }, { unread: 1 }];
    navigationState.pathname = "/mensagens/abc";

    render(<MobileBottomNav />);

    expect(screen.getByRole("link", { name: /Perfil/ })).toHaveAttribute(
      "href",
      "/perfil",
    );
    expect(screen.queryByRole("button", { name: /Entrar/ })).toBeNull();
    expect(screen.getAllByText("3")).toHaveLength(2);
    expect(screen.getByRole("link", { name: /Mensagens/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("só aparece em telas estreitas e respeita a área segura", () => {
    const { container } = render(<MobileBottomNav />);
    const nav = container.querySelector("nav");
    expect(nav?.className).toContain("lg:hidden");
    expect(nav?.className).toContain("safe-area-inset-bottom");
  });
});
