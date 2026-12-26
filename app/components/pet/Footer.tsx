"use client";

import Link from "next/link";
import { LuArrowUpRight } from "react-icons/lu";

import { useHostModal } from "@/app/hooks/usePetUI";
import { DESTINATIONS, SERVICE_IDS, SERVICE_META } from "./data";
import Logo from "./Logo";

const linkClass =
  "text-sm text-cream/70 transition hover:text-cream hover:underline underline-offset-4";

const PetFooter = () => {
  const openHost = useHostModal((state) => state.onOpen);
  const explore = SERVICE_IDS.map((id) => ({
    key: id,
    label: SERVICE_META[id].label,
  }));
  const niches = [
    { key: "senior", label: "Toca Sênior" },
    { key: "exoticos", label: "Território Exótico" },
    { key: "exclusivo", label: "Santuário 1x1" },
  ];

  return (
    <footer className="mt-24 bg-ink text-cream">
      <div className="mx-auto w-full max-w-[1240px] px-5 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-14 sm:px-8 lg:px-10 lg:pb-14">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream/70">
              Hospedagem pet com cara de casa. Conectamos tutores a anfitriões
              que cuidam como a gente cuidaria dos nossos.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-cream/50">
              Feito com carinho para tutores e anfitriões.
            </p>
          </div>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-cream/45">
              Explorar
            </p>
            <ul className="mt-4 space-y-2.5">
              {explore.map((item) => (
                <li key={item.key}>
                  <Link href={`/servicos/${item.key}`} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
              {niches.map((item) => (
                <li key={item.key}>
                  <Link
                    href={`/?cat=${item.key}#resultados`}
                    className={linkClass}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-cream/45">
              Cidades
            </p>
            <ul className="mt-4 space-y-2.5">
              {DESTINATIONS.slice(0, 6).map((item) => (
                <li key={item.city}>
                  <Link
                    href={`/?q=${encodeURIComponent(item.city)}#resultados`}
                    className={linkClass}
                  >
                    {item.city}, {item.uf}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-cream/45">
              Por aqui
            </p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link href="/reservas" className={linkClass}>
                  Agenda da Matilha
                </Link>
              </li>
              <li>
                <Link href="/favoritos" className={linkClass}>
                  Cantinhos favoritos
                </Link>
              </li>
              <li>
                <Link href="/pets" className={linkClass}>
                  Carteirinha dos pets
                </Link>
              </li>
              <li>
                <Link href="/mensagens" className={linkClass}>
                  Latidos & Miau
                </Link>
              </li>
              <li>
                <Link href="/ajuda" className={linkClass}>
                  Central de ajuda
                </Link>
              </li>
              <li>
                <Link href="/termos" className={linkClass}>
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link href="/privacidade" className={linkClass}>
                  Privacidade e LGPD
                </Link>
              </li>
              <li>
                <Link href="/seguranca" className={linkClass}>
                  Segurança e garantia
                </Link>
              </li>
              <li>
                <Link
                  href="/seja-anfitriao"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-sun transition hover:text-cream"
                >
                  Quero ser anfitrião
                  <LuArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openHost}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-cream/70 transition hover:text-cream"
                >
                  Publicar meu espaço
                  <LuArrowUpRight size={15} aria-hidden="true" />
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-cream/10 pt-6 text-xs text-cream/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 HospedaPet. Projeto demonstrativo.</p>
          <p>Pagamento em modo simulado (sandbox) até o provedor ser configurado.</p>
        </div>
      </div>
    </footer>
  );
};

export default PetFooter;
