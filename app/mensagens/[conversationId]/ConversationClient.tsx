"use client";

import Link from "next/link";
import { AvatarPhoto } from "@/app/components/pet/Photo";
import { useEffect, useRef, useState } from "react";
import {
  LuArrowLeft,
  LuBan,
  LuCheckCheck,
  LuFlag,
  LuMessageSquare,
  LuSend,
  LuShieldCheck,
} from "react-icons/lu";
import toast from "react-hot-toast";

import { useDemo } from "@/app/components/pet/DemoProvider";
import { listingHref } from "@/app/components/pet/data";
import useScrollToTop from "@/app/hooks/useScrollToTop";

interface ConversationClientProps {
  conversationId: string;
}

const QUICK_REPLIES = [
  "Podemos agendar um Meet & Greet?",
  "Meu pet toma remédio todos os dias às 8h.",
  "Qual é a rotina de passeios e alimentação?",
];

function messageTime(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const ConversationClient: React.FC<ConversationClientProps> = ({
  conversationId,
}) => {
  useScrollToTop();
  const {
    conversations,
    findListing,
    ready,
    sendMessage,
    markConversationRead,
    toggleBlockConversation,
    reportConversation,
  } = useDemo();
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reportReason, setReportReason] = useState("Comportamento inadequado");
  const [reportDetails, setReportDetails] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const conversation = conversations.find((item) => item.id === conversationId);
  const listing = conversation ? findListing(conversation.listingId) : undefined;
  const messageCount = conversation?.messages.length ?? 0;

  useEffect(() => {
    if (!conversation) {
      return;
    }

    markConversationRead(conversation.id);
  }, [conversation, messageCount, markConversationRead]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messageCount]);

  if (!ready) {
    return (
      <div className="mx-auto w-full max-w-[900px] animate-pulse px-5 py-10 sm:px-8 lg:px-10">
        <div className="h-8 w-40 rounded-full bg-sand" />
        <div className="mt-6 h-[420px] rounded-[28px] border border-line bg-sand/60" />
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="mx-auto w-full max-w-[900px] px-5 py-16 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-xl rounded-[2rem] border border-line bg-white px-6 py-12 text-center sm:px-10">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-coral-soft text-coral-dark">
            <LuMessageSquare size={28} aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-display text-4xl font-semibold tracking-[-0.025em] text-ink">
            Conversa não encontrada
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
            A conversa pode ter saído do navegador. Abra um anfitrião e envie
            uma mensagem para começar de novo.
          </p>
          <Link
            href="/mensagens"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-coral px-6 py-3 text-sm font-extrabold text-white transition hover:bg-coral-dark"
          >
            Ver minhas mensagens
          </Link>
        </div>
      </div>
    );
  }

  const avatar = listing?.host.avatar ?? null;
  const blocked = Boolean(conversation.blocked);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const text = draft.trim();

    if (!text || blocked || sending) {
      return;
    }
    setSending(true);
    setDraft("");
    try {
      await sendMessage(conversation.id, text);
    } catch {
      setDraft(text);
    } finally {
      setSending(false);
    }
  };

  // Resposta rápida só preenche: a pessoa revisa antes de enviar.
  const sendQuick = (text: string) => {
    if (blocked) {
      return;
    }
    setDraft(text);
  };

  const onToggleBlock = async () => {
    try {
      await toggleBlockConversation(conversation.id);
      toast.success(
        blocked
          ? "Anfitrião desbloqueado. Você pode conversar de novo."
          : "Anfitrião bloqueado. Ele não pode mais enviar mensagens.",
      );
    } catch {
      // Provider já avisou o erro.
    }
  };

  return (
    <div className="mx-auto w-full max-w-[900px] px-5 pb-6 pt-6 sm:px-8 md:pt-10 lg:px-10">
      <Link
        href="/mensagens"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-muted transition hover:text-ink"
      >
        <LuArrowLeft size={15} aria-hidden="true" />
        Todas as conversas
      </Link>

      <div className="mt-4 overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_16px_44px_rgba(34,48,42,0.09)]">
        <header className="flex flex-wrap items-center gap-4 border-b border-line px-5 py-4 sm:px-6">
          <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-full bg-sand">
            <AvatarPhoto src={avatar} sizes="48px" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-extrabold text-ink">
              {conversation.hostName}
            </p>
            {listing ? (
              <Link
                href={listingHref(listing.id)}
                className="block truncate text-xs font-bold text-moss underline-offset-2 hover:underline"
              >
                {listing.title} · {listing.neighborhood}, {listing.city}
              </Link>
            ) : (
              <p className="text-xs text-muted">Anúncio removido</p>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void onToggleBlock()}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-extrabold text-ink transition hover:border-ink/30"
            >
              <LuBan size={13} aria-hidden="true" />
              {blocked ? "Desbloquear" : "Bloquear"}
            </button>
            <button
              type="button"
              onClick={() => setReporting((value) => !value)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-extrabold text-coral-dark transition hover:bg-coral-soft"
            >
              <LuFlag size={13} aria-hidden="true" />
              Denunciar
            </button>
          </div>
        </header>
        {reporting && (
          <form
            className="space-y-3 border-b border-line bg-coral-soft/50 px-5 py-4 sm:px-6"
            onSubmit={(event) => {
              event.preventDefault();
              void reportConversation({
                conversationId: conversation.id,
                listingId: conversation.listingId,
                reason: reportReason,
                details: reportDetails.trim() || undefined,
              })
                .then(() => {
                  setReporting(false);
                  setReportDetails("");
                  toast.success("Denúncia registrada. Obrigado por avisar.");
                })
                .catch(() => undefined);
            }}
          >
            <label className="block text-xs font-extrabold uppercase tracking-wide text-ink">
              Motivo da denúncia
              <select
                value={reportReason}
                onChange={(event) => setReportReason(event.target.value)}
                className="mt-1.5 w-full rounded-xl border-2 border-line bg-white px-3 py-2.5 text-sm font-semibold text-ink"
              >
                <option>Comportamento inadequado</option>
                <option>Informação falsa no anúncio</option>
                <option>Pedido de pagamento fora do app</option>
                <option>Preocupação com o bem-estar do pet</option>
                <option>Outro</option>
              </select>
            </label>
            <textarea
              value={reportDetails}
              onChange={(event) => setReportDetails(event.target.value)}
              placeholder="Detalhes (opcional)"
              aria-label="Detalhes da denúncia (opcional)"
              className="w-full rounded-xl border-2 border-line bg-white px-3 py-2.5 text-sm font-semibold text-ink"
              rows={2}
            />
            <button type="submit" className="rounded-full bg-coral px-5 py-2.5 text-xs font-extrabold text-white hover:bg-coral-dark">
              Enviar denúncia
            </button>
          </form>
        )}

        <div className="max-h-[52vh] min-h-[280px] space-y-3 overflow-y-auto bg-cream/60 px-5 py-5 sm:px-6">
          {conversation.messages.length === 0 ? (
            <div className="mx-auto max-w-sm rounded-2xl bg-white px-4 py-4 text-center text-sm text-muted">
              Envie a primeira mensagem para {conversation.hostName}. Pergunte
              sobre a rotina, tire dúvidas ou combine um Meet & Greet.
            </div>
          ) : (
            conversation.messages.map((message) => {
              const mine = message.from === "tutor";

              return (
                <div
                  key={message.id}
                  className={`flex ${mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm sm:max-w-[75%] ${
                      mine
                        ? "rounded-br-md bg-coral text-white"
                        : "rounded-bl-md border border-line bg-white text-ink"
                    }`}
                  >
                    <p>{message.text}</p>
                    <p
                      className={`mt-1.5 text-[10px] font-bold ${
                        mine ? "text-white/75" : "text-muted"
                      }`}
                    >
                      {messageTime(message.at)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>

        {blocked ? (
          <div className="border-t border-line bg-coral-soft px-5 py-5 text-sm font-bold text-coral-dark sm:px-6">
            Você bloqueou este anfitrião. Desbloqueie para enviar novas
            mensagens.
          </div>
        ) : (
          <div className="border-t border-line px-5 py-4 sm:px-6">
            <div className="mb-3 flex flex-wrap gap-2">
              {QUICK_REPLIES.map((text) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => sendQuick(text)}
                  className="rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-extrabold text-ink transition hover:border-ink/30"
                >
                  {text}
                </button>
              ))}
            </div>

            <form onSubmit={(event) => void submit(event)} className="flex items-end gap-2">
              <label htmlFor="message-input" className="sr-only">
                Escreva uma mensagem
              </label>
              <textarea
                id="message-input"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
                rows={2}
                maxLength={600}
                placeholder="Escreva sua mensagem para o anfitrião..."
                className="min-h-[52px] flex-1 resize-none rounded-2xl border-2 border-line bg-white px-4 py-3 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/70 focus:border-coral"
              />
              <button
                type="submit"
                disabled={!draft.trim() || sending}
                className="inline-flex h-[52px] shrink-0 items-center gap-2 rounded-2xl bg-coral px-5 text-sm font-extrabold text-white transition hover:bg-coral-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LuSend size={16} aria-hidden="true" />
                <span className="hidden sm:inline">Enviar</span>
              </button>
            </form>

            <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
              <LuShieldCheck
                size={13}
                className="mt-0.5 shrink-0 text-moss"
                aria-hidden="true"
              />
              Nunca envie dinheiro por fora do HospedaPet. Toda reserva tem a Garantia
              HospedaPet e suporte 24/7.
            </p>
          </div>
        )}
      </div>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-xs font-bold text-muted">
        <LuCheckCheck size={14} className="text-moss" aria-hidden="true" />
        As conversas ficam salvas na sua conta.
      </p>
    </div>
  );
};

export default ConversationClient;
