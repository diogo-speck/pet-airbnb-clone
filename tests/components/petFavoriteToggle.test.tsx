import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DemoProvider, useDemo } from "@/app/components/pet/DemoProvider";
import HeartButton from "@/app/components/pet/HeartButton";

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("react-hot-toast", () => ({ toast, default: toast }));

vi.mock("@/lib/supabase-catalog", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("@/lib/supabase-catalog")>();
  return {
    ...original,
    fetchSupabaseCatalog: vi.fn(async () => null),
    fetchCatalogFallback: vi.fn(async () => []),
  };
});

function FavoritesProbe() {
  const { favorites } = useDemo();
  return <output data-testid="favorites">{favorites.join(",")}</output>;
}

beforeEach(() => {
  window.localStorage.clear();
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      throw new Error("sem servidor");
    }),
  );
});

describe("favoritar no HospedaPet (regressão 24/12)", () => {
  it("salva e remove de verdade, com toast após a confirmação", async () => {
    const user = userEvent.setup();
    render(
      <DemoProvider>
        <HeartButton listingId="espaco-1" listingTitle="Quintal" />
        <FavoritesProbe />
      </DemoProvider>,
    );

    const heart = await screen.findByRole("button", {
      name: /Salvar Quintal nos favoritos/,
    });
    await user.click(heart);

    await waitFor(() =>
      expect(screen.getByTestId("favorites")).toHaveTextContent("espaco-1"),
    );
    expect(toast.success).toHaveBeenCalledWith("Salvo nos seus favoritos.");

    await user.click(
      screen.getByRole("button", { name: /Remover Quintal dos favoritos/ }),
    );
    await waitFor(() =>
      expect(screen.getByTestId("favorites")).toHaveTextContent(/^$/),
    );
    expect(toast.success).toHaveBeenCalledWith("Removido dos favoritos.");
  });
});
