import { apiFetch } from '@/lib/api';
import { getToken } from '@/lib/auth';
import SearchBar from './search-bar';
import type { TrendingTopic } from '@/types';

export default async function TrendingSidebar() {
  const token = getToken();
  let topics: TrendingTopic[] = [];

  try {
    topics = await apiFetch<TrendingTopic[]>('/posts/trending', {
      token: token ?? undefined,
      revalidate: 60,
    });
  } catch {
    // ignore
  }

  return (
    <aside className="w-80 py-6 px-4 sticky top-0 h-screen overflow-y-auto flex flex-col gap-4">
      {/* Busca */}
      <SearchBar />

      {/* Tendências */}
      {topics.length > 0 && (
        <div className="rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-800">
            <h2 className="font-bold text-gray-900 dark:text-gray-100">Tendências</h2>
          </div>
          {topics.map((topic, i) => (
            <div
              key={topic.tag}
              className="px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <p className="text-xs text-gray-400">Tendência · #{i + 1}</p>
              <p className="font-bold text-gray-900 dark:text-gray-100 text-sm mt-0.5">{topic.tag}</p>
              <p className="text-xs text-gray-400 mt-0.5">{topic.count} posts</p>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
