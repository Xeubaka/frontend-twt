import { apiFetch } from '@/lib/api';
import { getCurrentUser, getToken } from '@/lib/auth';
import PostCard from '@/components/post-card';
import type { Post } from '@/types';

export const dynamic = 'force-dynamic';

export default async function BookmarksPage() {
  const user = getCurrentUser()!;
  const token = getToken()!;

  let bookmarks: Post[] = [];
  try {
    bookmarks = await apiFetch<Post[]>('/bookmarks', { token });
  } catch {
    // ignore
  }

  return (
    <div>
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-200 dark:border-gray-800 px-4 py-3">
        <h1 className="text-xl font-bold">Salvos</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">@{user.user_name}</p>
      </header>

      {bookmarks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <BookmarkIcon className="h-12 w-12 mb-4 opacity-40" />
          <p className="text-lg font-semibold">Nenhum post salvo</p>
          <p className="text-sm mt-1">Salve posts para acessá-los aqui mais tarde.</p>
        </div>
      ) : (
        <section>
          {bookmarks.map((post) => (
            <PostCard key={post.id} post={post} currentUserId={user.id} />
          ))}
        </section>
      )}
    </div>
  );
}

function BookmarkIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
    </svg>
  );
}
