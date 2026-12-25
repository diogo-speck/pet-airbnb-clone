import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import AuthModal from "@/app/components/pet/AuthModal";
import { useAuthModal } from "@/app/hooks/usePetUI";

const requestPasswordReset = vi.hoisted(() => vi.fn());
const routerPush = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase-account", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("@/lib/supabase-account")>();
  return { ...original, requestPasswordReset };
});
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: routerPush }),
}));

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
  routerPush.mockReset();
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

  it("colar link válido leva à nova senha sem pedir e-mail de novo", async () => {
    render(<AuthModal />);

    await userEvent.click(
      screen.getByRole("button", { name: "Esqueci minha senha" }),
    );
    const field = screen.getByLabelText("Colar link de recuperação");
    await userEvent.type(
      field,
      "https://localhost/redefinir-senha#access_token=aaa&refresh_token=bbb&type=recovery",
    );
    await userEvent.click(
      screen.getByRole("button", {
        name: "Usar este link para criar nova senha",
      }),
    );

    expect(routerPush).toHaveBeenCalledWith(
      "/redefinir-senha/#access_token=aaa&refresh_token=bbb&type=recovery",
    );
    expect(requestPasswordReset).not.toHaveBeenCalled();
  });

  it("link colado inválido mostra erro, mantém o campo e não navega", async () => {
    render(<AuthModal />);

    await userEvent.click(
      screen.getByRole("button", { name: "Esqueci minha senha" }),
    );
    const field = screen.getByLabelText("Colar link de recuperação");
    await userEvent.type(field, "link-errado");
    await userEvent.click(
      screen.getByRole("button", {
        name: "Usar este link para criar nova senha",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent("Não achei");
    expect(field).toHaveValue("link-errado");
    expect(routerPush).not.toHaveBeenCalled();
  });
});
