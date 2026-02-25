import { redirect } from 'next/navigation';
import { getCurrentUser, getToken } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import NavSidebar from '@/components/nav-sidebar';
import TrendingSidebar from '@/components/trending-sidebar';
import type { User } from '@/types';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = getCurrentUser();
  if (!user) redirect('/login');

  const token = getToken()!;
  let avatarUrl: string | null = null;
  try {
    const profile = await apiFetch<User>(`/users/${user.id}`, { token, revalidate: 60 });
    avatarUrl = profile.avatar_url ?? null;
  } catch {
    // ignore
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <div className="max-w-[1280px] mx-auto flex min-h-screen">
        <NavSidebar userId={user.id} userName={user.user_name} avatarUrl={avatarUrl} />

        {/* Feed: expande entre sidebar e trending, borda direita separa do trending */}
        <main className="flex-1 min-w-0 border-r border-gray-200 dark:border-gray-800 min-h-screen pb-16 sm:pb-0">
          {children}
        </main>

        {/* Trending: só em telas xl+ */}
        <div className="hidden xl:block shrink-0">
          <TrendingSidebar />
        </div>
      </div>
    </div>
  );
}
