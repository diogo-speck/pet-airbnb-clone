import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ProfileClient from "@/app/perfil/ProfileClient";
import { useAuthModal, useHostModal } from "@/app/hooks/usePetUI";

const demo = vi.hoisted(() => ({
  ready: true,
  user: null as null | {
    name?: string;
    email?: string;
    image?: string | null;
    isGuest?: boolean;
  },
  myListings: [] as Record<string, unknown>[],
  hostReservations: vi.fn(async () => [] as { endDate: string }[]),
  setProfilePhoto: vi.fn(async () => undefined),
}));

vi.mock("@/app/components/pet/DemoProvider", () => ({
  useDemo: () => demo,
}));

const listing = (over: Record<string, unknown>) => ({
  id: "espaco-1",
  title: "Resenha",
  neighborhood: "Centro",
  city: "Itajaí",
  price: 100,
  priceUnit: "passeio",
  images: [],
  paused: false,
  ...over,
});

beforeEach(() => {
  demo.ready = true;
  demo.user = null;
  demo.myListings = [];
  demo.hostReservations.mockReset();
  demo.hostReservations.mockResolvedValue([]);
  useAuthModal.setState({ isOpen: false });
  useHostModal.setState({ isOpen: false });
});

describe("perfil com anfitrião", () => {
  it("logado com espaços vê resumo No ar/Pausado, reservas por vir e atalhos", async () => {
    demo.user = { name: "Diogo", email: "diogo@exemplo.com", isGuest: false };
    demo.myListings = [
      listing({}),
      listing({ id: "espaco-2", title: "DogSitter", paused: true }),
    ];
    const future = new Date(Date.now() + 7 * 86400000)
      .toISOString()
      .slice(0, 10);
    demo.hostReservations.mockResolvedValue([{ endDate: future }]);

    render(<ProfileClient />);

    expect(screen.getByText("Seus espaços")).toBeTruthy();
    expect(screen.getByText("Resenha")).toBeTruthy();
    expect(screen.getByText("No ar")).toBeTruthy();
    expect(screen.getByText("Pausado")).toBeTruthy();
    expect(screen.getAllByText(/R\$ 100 passeio/)).toHaveLength(2);
    expect(
      await screen.findByText(/1 reserva recebida por vir/),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: /Área do anfitrião/ }),
    ).toHaveAttribute("href", "/anfitriao");

    await userEvent.click(
      screen.getByRole("button", { name: /Publicar novo espaço/ }),
    );
    expect(useHostModal.getState().isOpen).toBe(true);
  });

  it("visitante sem espaços vê convite para publicar e entrar", async () => {
    render(<ProfileClient />);

    expect(screen.getByText(/Publique um espaço/)).toBeTruthy();
    await userEvent.click(
      screen.getByRole("button", { name: /Publicar meu espaço/ }),
    );
    expect(useHostModal.getState().isOpen).toBe(true);
  });
});

describe("descoberta das Configurações no Perfil", () => {
  it("botão Configurações no topo aponta para a seção, antes de Primeiros passos", () => {
    render(<ProfileClient />);
    const link = screen.getByRole("link", { name: /Configurações/ });
    expect(link).toHaveAttribute("href", "#configuracoes");
    const settings = document.getElementById("configuracoes");
    expect(settings).not.toBeNull();
    const primeiros = screen.getByRole("heading", {
      name: "Primeiros passos",
    });
    // Configurações vem antes de Primeiros passos no documento.
    expect(
      settings!.compareDocumentPosition(primeiros) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
