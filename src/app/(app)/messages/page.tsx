import { getConversationsAction } from '@/actions/messages';
import ConversationList from '@/components/conversation-list';
import MessagesHeader from '@/components/messages-header';

export const dynamic = 'force-dynamic';

export default async function MessagesPage() {
  const conversations = await getConversationsAction();

  return (
    <div className="min-h-screen">
      <MessagesHeader />
      <ConversationList conversations={conversations} />
    </div>
  );
}
