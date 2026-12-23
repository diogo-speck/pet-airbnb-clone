import { Suspense } from "react";

import ConversationClient from "./ConversationClient";
import LocalConversationClient from "./LocalConversationClient";

interface ConversationPageProps {
  params: Promise<{ conversationId: string }>;
}

export const metadata = {
  title: "Conversa | HospedaPet",
  description: "Converse com o anfitrião do seu pet pelo HospedaPet.",
};

/** The seeded conversation gets a page; "local" serves browser-created ones. */
export function generateStaticParams() {
  return [{ conversationId: "conv-casa-vila-madalena" }, { conversationId: "local" }];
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
