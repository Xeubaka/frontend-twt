'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { getFeedAction, getExploreAction } from '@/actions/posts';
import PostCard from './post-card';
import type { Post } from '@/types';

interface FeedTabsProps {
  userId: string;
  avatarUrl?: string | null;
  userInitial: string;
}

export default function FeedTabs({ userId }: FeedTabsProps) {
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab') === 'following' ? 'following' : 'foryou';

  const [posts, setPosts] = useState<Post[]>([]);
  const [isPending, startTransition] = useTransition();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    startTransition(async () => {
      const data = tab === 'following'
        ? await getFeedAction(userId)
        : await getExploreAction();
      setPosts(data);
      setInitialized(true);
    });
  }, [tab, userId]);

  return (
    <>
      {/* Tabs */}
      <div className="sticky top-[57px] z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-200 dark:border-gray-800 flex">
        <Link
          href="/?tab=foryou"
          className={`flex-1 py-3 text-center text-sm font-semibold transition-colors border-b-2 ${
            tab === 'foryou'
              ? 'border-sky-500 text-sky-500'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-gray-100'
          }`}
        >
          Para você
        </Link>
        <Link
          href="/?tab=following"
          className={`flex-1 py-3 text-center text-sm font-semibold transition-colors border-b-2 ${
            tab === 'following'
              ? 'border-sky-500 text-sky-500'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-gray-100'
          }`}
        >
          Seguindo
        </Link>
      </div>

      {/* Feed */}
      <div className={isPending ? 'opacity-60 pointer-events-none' : ''}>
        {!initialized ? (
          <FeedSkeleton />
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <p className="text-lg font-semibold">
              {tab === 'following' ? 'Seu feed está vazio' : 'Nenhum post ainda'}
            </p>
            <p className="text-sm mt-1">
              {tab === 'following'
                ? 'Siga outras pessoas para ver os posts delas aqui.'
                : 'Seja o primeiro a publicar algo!'}
            </p>
          </div>
        ) : (
          <section>
            {posts.map((post) => (
              <PostCard key={post.id} post={post} currentUserId={userId} />
            ))}
          </section>
        )}
      </div>
    </>
  );
}

function FeedSkeleton() {
  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-800">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="px-4 py-4 flex gap-3 animate-pulse">
          <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-800 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/4 rounded bg-gray-200 dark:bg-gray-800" />
            <div className="h-3 w-full rounded bg-gray-200 dark:bg-gray-800" />
            <div className="h-3 w-3/4 rounded bg-gray-200 dark:bg-gray-800" />
          </div>
        </div>
      ))}
    </div>
  );
}
