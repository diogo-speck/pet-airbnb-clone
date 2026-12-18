import Link from "next/link";
import {
  LuArrowRight,
  LuBadgeCheck,
  LuBan,
  LuCheck,
  LuFlag,
  LuHeartHandshake,
  LuLifeBuoy,
  LuMessageSquare,
  LuShieldCheck,
  LuStar,
} from "react-icons/lu";

export const metadata = {
  title: "Segurança e garantia | HospedaPet",
  description:
    "Verificação de antecedentes, Garantia HospedaPet, suporte 24/7, avaliações verificadas e boas práticas para uma reserva tranquila.",
};

const PILLARS = [
  {
    icon: LuBadgeCheck,
    title: "Anfitriões verificados",
    text: "Todo anfitrião passa por verificação de antecedentes. No perfil, o selo azul indica verificação básica e o selo dourado indica verificação avançada.",
    tone: "bg-[#e4eefb] text-[#1d5fa8]",
  },
  {
    icon: LuShieldCheck,
    title: "Garantia HospedaPet",
    text: "Toda reserva pelo HospedaPet inclui a Garantia HospedaPet, com reembolso de até R$ 25.000 para gastos veterinários elegíveis durante a estadia.",
    tone: "bg-sage text-moss",
  },
  {
    icon: LuLifeBuoy,
    title: "Suporte 24/7",
    text: "O time de apoio está disponível todos os dias, antes, durante e depois da reserva, para ajudar em qualquer imprevisto.",
    tone: "bg-coral-soft text-coral-dark",
  },
  {
    icon: LuStar,
    title: "Avaliações de tutores",
    text: "As avaliações vêm de quem reservou pelo HospedaPet. Use notas, comentários e o percentual de clientes recorrentes para escolher.",
    tone: "bg-sun/35 text-ink",
  },
];

const TIPS = [
  "Agende um Meet & Greet gratuito antes de reservar com um anfitrião novo.",
  "Leia as avaliações verificadas e observe o percentual de clientes recorrentes.",
  "Conte a rotina do pet por mensagem: comida, remédios, medos e manias.",
  "Combine tudo pelo HospedaPet. Nunca envie dinheiro por fora da plataforma.",
  "Confira se o anfitrião aceita o porte, a espécie e os cuidados especiais do seu pet.",
  "Em caso de dúvida ou problema, use o botão de denunciar na conversa ou fale com o suporte.",
];

const SafetyPage = () => {
  return (
    <div className="mx-auto w-full max-w-[1100px] px-5 pb-6 pt-8 sm:px-8 md:pt-12 lg:px-10">
      <section className="relative overflow-hidden rounded-[2.5rem] bg-moss px-6 py-10 text-cream sm:px-10 lg:px-14 lg:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-sun/15 blur-2xl"
        />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-cream/10 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-sun">
            <LuShieldCheck size={14} aria-hidden="true" />
            Segurança no HospedaPet
          </span>
          <h1 className="mt-5 font-display text-[40px] font-semibold leading-[1.02] tracking-[-0.025em] sm:text-[52px]">
            Cuidado com
            <br />
            <em className="font-light text-sun">tranquilidade.</em>
          </h1>
          <p className="mt-5 text-base leading-relaxed text-cream/80">
            Deixar o pet com alguém exige confiança. Por isso o HospedaPet reúne
            verificação de antecedentes, garantia, suporte e canais de
            denúncia em um só lugar.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/#resultados"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-cream px-7 py-3.5 text-sm font-extrabold text-ink transition hover:-translate-y-0.5 hover:bg-white"
            >
              Encontrar um anfitrião
              <LuArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              href="/ajuda"
              className="inline-flex items-center justify-center rounded-full border border-cream/25 px-6 py-3.5 text-sm font-extrabold text-cream transition hover:bg-cream/10"
            >
              Central de ajuda
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-12">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
          Como protegemos você
        </p>
        <h2 className="mt-2 font-display text-[34px] font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-[42px]">
          Quatro pilares de confiança
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.title}
                className="rounded-3xl border border-line bg-white p-6 shadow-[0_8px_28px_rgba(34,48,42,0.05)]"
              >
                <span
                  className={`grid h-11 w-11 place-items-center rounded-2xl ${pillar.tone}`}
                >
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-[23px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {pillar.text}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-sage text-moss">
              <LuHeartHandshake size={18} aria-hidden="true" />
            </span>
            <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-ink">
              Meet & Greet sem custo
            </h2>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Antes de reservar, marque um encontro em pessoa com o anfitrião. É a
            chance de ver o ambiente, apresentar o seu pet e tirar dúvidas sobre
            a rotina. Você agenda direto na página do anfitrião e o encontro
            aparece em Minhas reservas.
          </p>
          <ul className="mt-5 space-y-2.5 text-sm font-semibold text-ink">
            {[
              "Escolha dia, horário e um recado para o anfitrião",
              "Leve o pet e observe como ele se sente no espaço",
              "Combine alimentação, medicação e passeios",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage text-moss">
                  <LuCheck size={12} strokeWidth={3} aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-line bg-cream p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-coral-soft text-coral-dark">
              <LuBan size={18} aria-hidden="true" />
            </span>
            <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-ink">
              Bloquear e denunciar
            </h2>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Toda conversa tem as opções de bloquear o contato e denunciar uma
            mensagem. Bloquear impede novas mensagens; denunciar avisa o time de
            apoio para revisar o caso. Você pode desbloquear quando quiser.
          </p>
          <Link
            href="/mensagens"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-5 py-3 text-sm font-extrabold text-ink transition hover:border-ink/35"
          >
            <LuMessageSquare size={16} aria-hidden="true" />
            Ver minhas mensagens
          </Link>
        </div>
      </section>

      <section className="mt-12 rounded-[2rem] border border-line bg-white px-6 py-8 sm:px-10">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-sun/35 text-ink">
            <LuFlag size={18} aria-hidden="true" />
          </span>
          <h2 className="font-display text-[28px] font-semibold tracking-[-0.02em] text-ink">
            Boas práticas para uma reserva tranquila
          </h2>
        </div>
        <ul className="mt-6 grid gap-3.5 sm:grid-cols-2">
          {TIPS.map((tip) => (
            <li
              key={tip}
              className="flex items-start gap-2.5 text-sm font-semibold leading-snug text-ink"
            >
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage text-moss">
                <LuCheck size={12} strokeWidth={3} aria-hidden="true" />
              </span>
              {tip}
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-8 text-center text-xs leading-relaxed text-muted">
        O HospedaPet é um projeto demonstrativo. Garantia, verificações e suporte são
        simulados para mostrar a experiência completa de um marketplace de
        cuidado pet.
      </p>
    </div>
  );
};

export default SafetyPage;
