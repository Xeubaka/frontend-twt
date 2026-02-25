import { getCurrentUser } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import { getToken } from '@/lib/auth';
import PostForm from '@/components/post-form';
import FeedTabs from '@/components/feed-tabs';
import type { User } from '@/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const user = getCurrentUser()!;
  const token = getToken()!;

  let avatarUrl: string | null = null;
  try {
    const profile = await apiFetch<User>(`/users/${user.id}`, { token, revalidate: 60 });
    avatarUrl = profile.avatar_url ?? null;
  } catch {
    // ignore
  }

  return (
    <div>
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-200 dark:border-gray-800 px-4 py-3">
        <h1 className="text-xl font-bold">Início</h1>
      </header>

      <PostForm
        avatarUrl={avatarUrl}
        userInitial={user.user_name[0]?.toUpperCase() ?? '?'}
      />

      <FeedTabs
        userId={user.id}
        avatarUrl={avatarUrl}
        userInitial={user.user_name[0]?.toUpperCase() ?? '?'}
      />
    </div>
  );
}
