'use client';

import { useState, useTransition } from 'react';
import { followUserAction } from '@/actions/interactions';

interface FollowButtonProps {
  targetId: string;
}

export default function FollowButton({ targetId }: FollowButtonProps) {
  const [following, setFollowing] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    const prev = following;
    setFollowing(!prev);

    startTransition(async () => {
      const result = await followUserAction(targetId);
      if ('error' in result) {
        setFollowing(prev);
      } else {
        setFollowing(result.following);
      }
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={`rounded-full px-5 py-2 text-sm font-bold transition-colors disabled:opacity-60 ${
        following
          ? 'border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 hover:border-red-300 hover:bg-red-50 dark:hover:bg-red-950 hover:text-red-500'
          : 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-700 dark:hover:bg-gray-100'
      }`}
    >
      {isPending ? '…' : following ? 'Seguindo' : 'Seguir'}
    </button>
  );
}
