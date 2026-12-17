import { redirect } from "next/navigation";

/** Compatibilidade: a rota antiga aponta para Minhas reservas. */
export default function ViagensRedirectPage() {
  redirect("/reservas");
}
