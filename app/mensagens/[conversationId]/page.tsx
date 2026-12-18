import { Suspense } from "react";

import { PET_LISTINGS } from "@/app/components/pet/data";

import ConversationClient from "./ConversationClient";
import LocalConversationClient from "./LocalConversationClient";

interface ConversationPageProps {
  params: Promise<{ conversationId: string }>;
}

export const metadata = {
  title: "Conversa | Colo",
  description: "Converse com o anfitrião do seu pet pelo Colo.",
};

/** Pre-render conversations with known listings plus the generic route. */
export function generateStaticParams() {
  return [
    ...PET_LISTINGS.map((listing) => ({
      conversationId: `conv-${listing.id}`,
    })),
    { conversationId: "local" },
  ];
}

const ConversationPage = async ({ params }: ConversationPageProps) => {
  const { conversationId } = await params;

  if (conversationId === "local") {
    return (
      <Suspense fallback={null}>
        <LocalConversationClient />
      </Suspense>
    );
  }

  return <ConversationClient conversationId={conversationId} />;
};

export default ConversationPage;
