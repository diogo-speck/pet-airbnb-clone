"use client";

import Image from "next/image";
import Link from "next/link";
import { LuArrowRight, LuBan, LuMessageSquare } from "react-icons/lu";

import { useDemo } from "@/app/components/pet/DemoProvider";
import { conversationHref } from "@/app/components/pet/data";
import useScrollToTop from "@/app/hooks/useScrollToTop";

function previewTime(iso?: string) {
  if (!iso) {
    return "";
  }

  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
  });
}

const MessagesClient = () => {
  useScrollToTop();
  const { conversations, findListing, ready } = useDemo();

  const ordered = [...conversations].sort((a, b) => {
    const aLast = a.messages[a.messages.length - 1]?.at ?? "";
    const bLast = b.messages[b.messages.length - 1]?.at ?? "";
    return new Date(bLast).getTime() - new Date(aLast).getTime();
  });

  return (
    <div className="mx-auto w-full max-w-[1000px] px-5 pb-4 pt-8 sm:px-8 md:pt-12 lg:px-10">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
            Suas conversas
          </p>
          <h1 className="mt-2 font-display text-[38px] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[46px]">
            Mensagens
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            Fale com o anfitrião antes, durante e depois da reserva. As
            conversas ficam salvas neste navegador.
          </p>
        </div>
        <Link
          href="/#resultados"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-ink/15 bg-white px-5 py-3 text-sm font-extrabold text-ink transition hover:border-ink/35 sm:self-auto"
        >
          Explorar lugares
          <LuArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {!ready ? (
        <div className="mt-9 space-y-3">
          {[0, 1].map((item) => (
            <div
              key={item}
              className="h-[96px] animate-pulse rounded-3xl border border-line bg-sand/60"
            />
          ))}
        </div>
      ) : ordered.length === 0 ? (
        <div className="mt-9 rounded-[2rem] border border-line bg-white px-6 py-14 text-center sm:px-10">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-coral-soft text-coral-dark">
            <LuMessageSquare size={28} aria-hidden="true" />
          </span>
          <h2 className="mt-5 font-display text-[32px] font-semibold tracking-[-0.02em] text-ink">
            Nenhuma conversa ainda
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            Escolha um anfitrião e envie uma mensagem para combinar o cuidado,
            tirar dúvidas ou marcar um Meet & Greet.
          </p>
          <Link
            href="/#resultados"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3 text-sm font-extrabold text-white transition hover:bg-coral-dark"
          >
            Encontrar um anfitrião
            <LuArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-9 space-y-3">
          {ordered.map((conversation) => {
            const listing = findListing(conversation.listingId);
            const last = conversation.messages[conversation.messages.length - 1];
            const avatar = listing?.host.avatar ?? "/images/avatars/voce.jpg";

            return (
              <Link
                key={conversation.id}
                href={conversationHref(conversation.id)}
                className="flex items-center gap-4 rounded-3xl border border-line bg-white p-4 shadow-[0_8px_26px_rgba(34,48,42,0.05)] transition hover:border-coral/40 hover:shadow-[0_12px_32px_rgba(34,48,42,0.09)] sm:p-5"
              >
                <span className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-full bg-sand">
                  <Image
                    src={avatar}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-[15px] font-extrabold text-ink">
                      {conversation.hostName}
                    </p>
                    {conversation.blocked && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-coral-soft px-2 py-0.5 text-[10px] font-extrabold text-coral-dark">
                        <LuBan size={11} aria-hidden="true" />
                        Bloqueada
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs font-bold text-moss">
                    {listing?.title ?? "Anúncio removido"}
                  </p>
                  <p className="mt-1 truncate text-sm text-muted">
                    {last
                      ? `${last.from === "tutor" ? "Você: " : ""}${last.text}`
                      : "Comece a conversa com o anfitrião."}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className="text-[11px] font-bold text-muted">
                    {previewTime(last?.at)}
                  </span>
                  {conversation.unread > 0 && (
                    <span className="grid h-6 min-w-6 place-items-center rounded-full bg-coral px-2 text-[11px] font-extrabold text-white">
                      {conversation.unread}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MessagesClient;
