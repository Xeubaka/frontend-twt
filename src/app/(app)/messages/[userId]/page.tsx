import { getCurrentUser } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import { getToken } from '@/lib/auth';
import ChatWindow from '@/components/chat-window';
import Link from 'next/link';
import type { User, Conversation } from '@/types';

export const dynamic = 'force-dynamic';

interface Props {
  params: { userId: string };
  searchParams: { sharePost?: string };
}

export default async function ChatPage({ params, searchParams }: Props) {
  const me = getCurrentUser();
  if (!me) return null;

  const token = getToken()!;

  let otherUser: Pick<User, 'id' | 'user_name' | 'avatar_url'> | null = null;
  let conversationId: string | null = null;

  try {
    otherUser = await apiFetch<User>(`/users/${params.userId}`, { token });
  } catch {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <p>Usuário não encontrado.</p>
        <Link href="/messages" className="mt-2 text-sky-500 hover:underline text-sm">
          Voltar para mensagens
        </Link>
      </div>
    );
  }

  try {
    const conversations = await apiFetch<Conversation[]>('/dms', { token });
    const conv = conversations.find(
      (c) => c.other_user.id === otherUser!.id,
    );
    if (conv) conversationId = conv.id;
  } catch {
    // conversation may not exist yet
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex items-center gap-3">
        <Link
          href="/messages"
          className="text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
          aria-label="Voltar"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-full bg-sky-100 dark:bg-sky-900 overflow-hidden flex items-center justify-center shrink-0">
            {otherUser.avatar_url ? (
              <img src={otherUser.avatar_url} alt={otherUser.user_name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-sky-500 font-bold text-sm">
                {otherUser.user_name[0].toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <Link
              href={`/profile/${otherUser.user_name}`}
              className="font-bold text-gray-900 dark:text-gray-100 hover:underline text-sm"
            >
              {otherUser.user_name}
            </Link>
          </div>
        </div>
      </header>

      <ChatWindow
        currentUserId={me.id}
        recipientId={otherUser.id}
        initialConversationId={conversationId}
        sharePostId={searchParams.sharePost}
      />
    </div>
  );
}
