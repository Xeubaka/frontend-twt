import Link from 'next/link';
import { getNotificationsAction, markAllReadAction } from '@/actions/notifications';
import type { Notification } from '@/types';

export const dynamic = 'force-dynamic';

function notificationText(n: Notification): string {
  switch (n.type) {
    case 'LIKE': return 'curtiu seu post';
    case 'REPOST': return 'repostou seu post';
    case 'COMMENT': return 'comentou no seu post';
    case 'FOLLOW': return 'começou a seguir você';
  }
}

export default async function NotificationsPage() {
  await markAllReadAction();
  const notifications = await getNotificationsAction();

  return (
    <div>
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-200 dark:border-gray-800 px-4 py-3">
        <h1 className="text-xl font-bold">Notificações</h1>
      </header>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <BellIcon className="h-12 w-12 mb-4 opacity-40" />
          <p className="text-lg font-semibold">Nenhuma notificação ainda</p>
          <p className="text-sm mt-1">Quando alguém interagir com você, aparecerá aqui.</p>
        </div>
      ) : (
        <ul>
          {notifications.map((n) => (
            <li
              key={n.id}
              className={`flex items-start gap-3 px-4 py-4 border-b border-gray-200 dark:border-gray-800 transition-colors hover:bg-gray-50 dark:hover:bg-gray-900 ${
                !n.read ? 'bg-sky-50/50 dark:bg-sky-950/20' : ''
              }`}
            >
              <Link href={`/profile/${n.actor.user_name}`} className="shrink-0">
                <div className="h-10 w-10 rounded-full bg-sky-100 dark:bg-sky-900 overflow-hidden flex items-center justify-center">
                  {n.actor.avatar_url ? (
                    <img src={n.actor.avatar_url} alt={n.actor.user_name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-sky-500 font-bold text-sm">
                      {n.actor.user_name[0].toUpperCase()}
                    </span>
                  )}
                </div>
              </Link>

              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 dark:text-gray-100">
                  <Link
                    href={`/profile/${n.actor.user_name}`}
                    className="font-bold hover:underline"
                  >
                    @{n.actor.user_name}
                  </Link>{' '}
                  {notificationText(n)}
                </p>

                {n.post && (
                  <Link
                    href={`/posts/${n.post.id}`}
                    className="mt-1 block text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 truncate"
                  >
                    {n.post.content}
                  </Link>
                )}

                <p className="text-xs text-gray-400 mt-1">
                  {new Date(n.created_at).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>

              <NotificationTypeIcon type={n.type} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function NotificationTypeIcon({ type }: { type: Notification['type'] }) {
  if (type === 'LIKE') {
    return (
      <span className="shrink-0 text-pink-500">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </span>
    );
  }
  if (type === 'REPOST') {
    return (
      <span className="shrink-0 text-green-500">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3l-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3l-3 3" />
        </svg>
      </span>
    );
  }
  if (type === 'COMMENT') {
    return (
      <span className="shrink-0 text-sky-500">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
        </svg>
      </span>
    );
  }
  // FOLLOW
  return (
    <span className="shrink-0 text-sky-500">
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
      </svg>
    </span>
  );
}

function BellIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
  );
}
