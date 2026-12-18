import Link from "next/link";
import {
  LuArrowRight,
  LuCalendarDays,
  LuHandCoins,
  LuMessageSquare,
  LuPawPrint,
  LuShieldCheck,
} from "react-icons/lu";

export const metadata = {
  title: "Central de ajuda | HospedaPet",
  description:
    "Respostas sobre reservas, pagamento, Meet & Greet, mensagens, segurança e como ser anfitrião no HospedaPet.",
};

const SECTIONS: {
  title: string;
  icon: typeof LuPawPrint;
  items: { question: string; answer: string }[];
}[] = [
  {
    title: "Geral",
    icon: LuPawPrint,
    items: [
      {
        question: "O que é o HospedaPet?",
        answer:
          "O HospedaPet é um marketplace de cuidado pet: você encontra anfitriões locais para hospedagem, creche, passeio, visitas em casa, cuidado na sua casa e treinamento. A busca permite filtrar por serviço, cidade, datas, porte, quintal, filhotes, idosos e aplicação de medicação.",
      },
      {
        question: "Quais pets o HospedaPet atende?",
        answer:
          "O foco são cães e gatos de qualquer idade, de filhotes a idosos. Cada anfitrião informa quais espécies e portes recebe, além de condições como quintal fechado e aplicação de medicação.",
      },
      {
        question: "Preciso criar conta?",
        answer:
          "Não para começar: você entra como visitante e já pode explorar, favoritar, reservar e publicar. Ao criar conta com e-mail e senha, favoritos, reservas, pets, mensagens e avaliações passam a ficar salvos na sua conta, no servidor.",
      },
    ],
  },
  {
    title: "Reservas e pagamento",
    icon: LuCalendarDays,
    items: [
      {
        question: "Como faço uma reserva?",
        answer:
          "Na página do anfitrião, escolha o serviço, as datas, o pet e a quantidade de pets. O valor total mostra o preço por unidade e a taxa de serviço de 10%. Escolha Pix ou cartão (simulados) e confirme.",
      },
      {
        question: "Posso reservar mais de um serviço com o mesmo anfitrião?",
        answer:
          "Sim. Vários anfitriões oferecem mais de um serviço, cada um com seu preço por unidade. Na página do perfil você vê a lista completa em Serviços e preços e escolhe o serviço na hora de reservar.",
      },
      {
        question: "Posso cancelar uma reserva?",
        answer:
          "Sim. Em Minhas reservas, cada reserva tem a opção de cancelar. As datas voltam a ficar livres no calendário do anfitrião. Nesta demonstração não há cobrança real.",
      },
      {
        question: "As datas ocupadas aparecem bloqueadas?",
        answer:
          "Sim. Datas já reservadas por outros tutores ou por você aparecem bloqueadas no calendário e são escondidas dos resultados quando você busca por datas.",
      },
    ],
  },
  {
    title: "Meet & Greet e mensagens",
    icon: LuMessageSquare,
    items: [
      {
        question: "O que é um Meet & Greet?",
        answer:
          "É um encontro em pessoa e gratuito entre você, seu pet e o anfitrião antes da reserva. Você agenda pela página do anfitrião escolhendo dia, horário e um recado. O encontro aparece em Minhas reservas.",
      },
      {
        question: "Como envio mensagens para o anfitrião?",
        answer:
          "Clique em Enviar mensagem na página do anfitrião. A conversa fica em Mensagens e você pode mandar textos, usar respostas rápidas, bloquear ou denunciar o contato. As respostas do anfitrião são simuladas na demonstração.",
      },
      {
        question: "Para que serve bloquear ou denunciar?",
        answer:
          "Bloquear impede novas mensagens na conversa. Denunciar registra um aviso para o time de apoio revisar. Você pode desbloquear quando quiser.",
      },
    ],
  },
  {
    title: "Segurança e confiança",
    icon: LuShieldCheck,
    items: [
      {
        question: "O que significa a verificação de antecedentes?",
        answer:
          "Cada anfitrião mostra o nível de verificação no perfil: básica (selo azul) ou avançada (selo dourado). É um sinal para avaliar a confiabilidade junto com avaliações e histórico.",
      },
      {
        question: "O que é a Garantia HospedaPet?",
        answer:
          "Toda reserva pelo HospedaPet inclui a Garantia HospedaPet, com reembolso de até R$ 25.000 para gastos veterinários elegíveis, além de suporte 24 horas por dia.",
      },
      {
        question: "As avaliações são verificadas?",
        answer:
          "As avaliações de exemplo vêm de tutores e reservas da demonstração. Você também pode avaliar uma reserva em Minhas reservas; sua avaliação aparece na página do anfitrião.",
      },
    ],
  },
  {
    title: "Para anfitriões",
    icon: LuHandCoins,
    items: [
      {
        question: "Como me tornar anfitrião?",
        answer:
          "Acesse Quero ser anfitrião ou clique em Publicar meu espaço. Você escolhe o serviço, a cidade, o bairro, o preço por unidade, a capacidade, os pets aceitos, o quintal e uma foto de capa.",
      },
      {
        question: "Como funciona o preço?",
        answer:
          "Você define o preço por noite, diária, passeio, visita ou sessão. O tutor paga o valor mais a taxa de serviço de 10% nesta demonstração. Use a calculadora em Quero ser anfitrião para estimar seus ganhos.",
      },
      {
        question: "Preciso oferecer todos os serviços?",
        answer:
          "Não. Escolha o serviço principal na publicação e adicione os demais conforme a sua rotina. Cada serviço aparece no perfil com o preço correspondente.",
      },
    ],
  },
];

const HELP_LINKS = [
  {
    href: "/seguranca",
    icon: LuShieldCheck,
    title: "Segurança e garantia",
    text: "Verificações, Garantia HospedaPet e suporte 24/7.",
  },
  {
    href: "/mensagens",
    icon: LuMessageSquare,
    title: "Minhas mensagens",
    text: "Converse com os anfitriões das suas reservas.",
  },
  {
    href: "/pets",
    icon: LuPawPrint,
    title: "Meus pets",
    text: "Cadastre perfis com rotina e cuidados especiais.",
  },
  {
    href: "/seja-anfitriao",
    icon: LuHandCoins,
    title: "Quero ser anfitrião",
    text: "Veja como publicar e estime seus ganhos.",
  },
];

const HelpPage = () => {
  return (
    <div className="mx-auto w-full max-w-[1000px] px-5 pb-6 pt-8 sm:px-8 md:pt-12 lg:px-10">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
          Central de ajuda
        </p>
        <h1 className="mt-2 font-display text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-[52px]">
          Como podemos ajudar?
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
          Respostas rápidas sobre busca, reservas, pagamento simulado, Meet &
          Greet, mensagens, segurança e publicação de espaços.
        </p>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {HELP_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-3xl border border-line bg-white p-5 transition hover:border-coral/40 hover:shadow-[0_12px_30px_rgba(34,48,42,0.08)]"
            >
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-coral-soft text-coral-dark transition group-hover:bg-coral group-hover:text-white">
                <Icon size={18} aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-extrabold text-ink">
                {item.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {item.text}
              </p>
            </Link>
          );
        })}
      </div>

      {SECTIONS.map((section) => {
        const Icon = section.icon;
        return (
          <section key={section.title} className="mt-12">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-sage text-moss">
                <Icon size={18} aria-hidden="true" />
              </span>
              <h2 className="font-display text-[28px] font-semibold tracking-[-0.02em] text-ink">
                {section.title}
              </h2>
            </div>

            <div className="mt-5 space-y-3">
              {section.items.map((item) => (
                <details
                  key={item.question}
                  className="group rounded-2xl border border-line bg-white px-5 py-4"
                >
                  <summary className="cursor-pointer list-none text-[15px] font-extrabold text-ink marker:hidden">
                    <span className="flex items-center justify-between gap-4">
                      {item.question}
                      <span className="text-xl leading-none text-coral transition group-open:rotate-45">
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        );
      })}

      <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-[28px] bg-moss px-6 py-7 text-cream sm:flex-row sm:items-center sm:px-8">
        <div>
          <p className="font-display text-[26px] font-semibold tracking-[-0.02em]">
            Ainda precisa de ajuda?
          </p>
          <p className="mt-1 text-sm text-cream/80">
            Fale com o anfitrião por mensagem ou veja a página de segurança.
          </p>
        </div>
        <Link
          href="/seguranca"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-cream px-6 py-3 text-sm font-extrabold text-ink transition hover:bg-white"
        >
          Segurança e garantia
          <LuArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
};

export default HelpPage;
