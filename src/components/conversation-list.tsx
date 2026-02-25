'use client';

import Link from 'next/link';
import type { Conversation } from '@/types';

interface Props {
  conversations: Conversation[];
}

export default function ConversationList({ conversations }: Props) {
  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <svg className="h-12 w-12 mb-4 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
        </svg>
        <p className="text-lg font-semibold">Nenhuma conversa ainda</p>
        <p className="text-sm mt-1">Siga alguém mutuamente para começar a conversar.</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-800">
      {conversations.map((conv) => (
        <Link
          key={conv.id}
          href={`/messages/${conv.other_user.id}`}
          className="flex items-center gap-3 px-4 py-4 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
        >
          <div className="relative shrink-0">
            <div className="h-12 w-12 rounded-full bg-sky-100 dark:bg-sky-900 overflow-hidden flex items-center justify-center">
              {conv.other_user.avatar_url ? (
                <img src={conv.other_user.avatar_url} alt={conv.other_user.user_name} className="h-full w-full object-cover" />
              ) : (
                <span className="text-sky-500 font-bold">
                  {conv.other_user.user_name[0].toUpperCase()}
                </span>
              )}
            </div>
            {conv.unread_count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-full bg-sky-500 text-white text-[10px] font-bold flex items-center justify-center">
                {conv.unread_count > 9 ? '9+' : conv.unread_count}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className={`font-semibold text-sm truncate ${conv.unread_count > 0 ? 'text-gray-900 dark:text-gray-100' : 'text-gray-700 dark:text-gray-300'}`}>
                {conv.other_user.user_name}
              </span>
              {conv.last_message && (
                <span className="text-xs text-gray-400 shrink-0">
                  {new Date(conv.last_message.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                </span>
              )}
            </div>
            <p className={`text-sm truncate mt-0.5 ${conv.unread_count > 0 ? 'font-medium text-gray-900 dark:text-gray-100' : 'text-gray-400'}`}>
              {conv.last_message
                ? conv.last_message.post
                  ? `📎 Post de @${conv.last_message.post.author.user_name}`
                  : conv.last_message.content ?? ''
                : 'Sem mensagens'}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}
