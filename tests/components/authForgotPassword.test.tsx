import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import AuthModal from "@/app/components/pet/AuthModal";
import { useAuthModal } from "@/app/hooks/usePetUI";

const requestPasswordReset = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase-account", () => ({ requestPasswordReset }));

vi.mock("@/app/components/pet/DemoProvider", () => ({
  useDemo: () => ({
    refresh: vi.fn(),
    authMode: "supabase",
    signIn: vi.fn(),
    signUp: vi.fn(),
  }),
}));

beforeEach(() => {
  requestPasswordReset.mockReset();
  useAuthModal.setState({ isOpen: true, mode: "login" });
});

describe("Esqueci minha senha", () => {
  it("pede o link e mostra mensagem genérica sem revelar a conta", async () => {
    requestPasswordReset.mockResolvedValue(undefined);
    render(<AuthModal />);

    await userEvent.click(
      screen.getByRole("button", { name: "Esqueci minha senha" }),
    );
    await userEvent.type(
      screen.getByLabelText("E-mail da conta"),
      "alguem@exemplo.com",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Enviar link de recuperação" }),
    );

    await waitFor(() => {
      expect(requestPasswordReset).toHaveBeenCalledWith("alguem@exemplo.com");
    });
    expect(
      await screen.findByText(/Se este e-mail tiver uma conta/),
    ).toBeInTheDocument();
  });

  it("erro da API aparece e não finge envio", async () => {
    requestPasswordReset.mockRejectedValue(
      new Error("Muitas tentativas. Aguarde um pouco e tente de novo."),
    );
    render(<AuthModal />);

    await userEvent.click(
      screen.getByRole("button", { name: "Esqueci minha senha" }),
    );
    await userEvent.type(
      screen.getByLabelText("E-mail da conta"),
      "alguem@exemplo.com",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Enviar link de recuperação" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Muitas tentativas",
    );
    expect(
      screen.queryByText(/Se este e-mail tiver uma conta/),
    ).not.toBeInTheDocument();
  });
});
