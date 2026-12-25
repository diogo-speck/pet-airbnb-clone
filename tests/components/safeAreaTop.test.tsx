import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import PetNavbar from "@/app/components/pet/Navbar";

vi.mock("@/app/components/pet/DemoProvider", () => ({
  useDemo: () => ({
    favorites: [],
    conversations: [],
    user: null,
    logout: vi.fn(),
  }),
}));

describe("safe-area superior", () => {
  it("header fixo reserva a área da barra de status (relógio/ícones)", () => {
    const { container } = render(<PetNavbar />);
    const header = container.querySelector("header");
    expect(header?.className).toContain("pt-[env(safe-area-inset-top)]");
  });
});
