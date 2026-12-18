import ConversationClient from "./ConversationClient";

interface ConversationPageProps {
  params: Promise<{ conversationId: string }>;
}

export const metadata = {
  title: "Conversa | HospedaPet",
  description: "Converse com o anfitrião do seu pet pelo HospedaPet.",
};

const ConversationPage = async ({ params }: ConversationPageProps) => {
  const { conversationId } = await params;

  return <ConversationClient conversationId={conversationId} />;
};

export default ConversationPage;
