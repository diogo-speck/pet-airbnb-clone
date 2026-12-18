"use client";

import { useSearchParams } from "next/navigation";

import ConversationClient from "./ConversationClient";

/** Conversation created in the browser; its id travels in the query. */
export default function LocalConversationClient() {
  const params = useSearchParams() ?? new URLSearchParams();
  return <ConversationClient conversationId={params.get("id") ?? ""} />;
}
