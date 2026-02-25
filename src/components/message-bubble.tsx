import Link from 'next/link';
import type { DirectMessage } from '@/types';

interface Props {
  message: DirectMessage;
  isSent: boolean;
}

export default function MessageBubble({ message, isSent }: Props) {
  const time = new Date(message.created_at).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className={`flex ${isSent ? 'justify-end' : 'justify-start'} mb-2`}>
      <div className={`max-w-[75%] ${isSent ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        {/* Shared post card */}
        {message.post && (
          <Link
            href={`/posts/${message.post.id}`}
            className={`block rounded-xl border p-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
              isSent
                ? 'bg-sky-50 dark:bg-sky-950 border-sky-200 dark:border-sky-800'
                : 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700'
            }`}
          >
            <p className="text-xs text-gray-400 mb-1 font-medium">
              📎 Post de @{message.post.author.user_name}
            </p>
            <p className="text-gray-700 dark:text-gray-300 line-clamp-3">
              {message.post.content}
            </p>
            {message.post.image_url && (
              <img
                src={message.post.image_url}
                alt="Imagem do post"
                className="mt-2 rounded-lg max-h-40 w-full object-cover"
              />
            )}
          </Link>
        )}

        {/* Text bubble */}
        {message.content && (
          <div
            className={`px-4 py-2.5 rounded-2xl text-sm ${
              isSent
                ? 'bg-sky-500 text-white rounded-tr-sm'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-tl-sm'
            }`}
          >
            {message.content}
          </div>
        )}

        <span className="text-[11px] text-gray-400 px-1">{time}</span>
      </div>
    </div>
  );
}
