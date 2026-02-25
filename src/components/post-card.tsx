'use client';

import { useState, useTransition, useRef, useEffect } from 'react';
import Link from 'next/link';
import { likePostAction, repostPostAction } from '@/actions/interactions';
import { deletePostAction } from '@/actions/posts';
import { bookmarkPostAction } from '@/actions/bookmarks';
import ShareDmModal from './share-dm-modal';
import type { Post } from '@/types';

interface PostCardProps {
  post: Post;
  currentUserId: string;
}

export default function PostCard({ post, currentUserId }: PostCardProps) {
  const [likeCount, setLikeCount] = useState(post._count?.likes ?? 0);
  const [repostCount, setRepostCount] = useState(post._count?.reposts ?? 0);
  const replyCount = post._count?.replies ?? 0;
  const [liked, setLiked] = useState(false);
  const [reposted, setReposted] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [showShareDmModal, setShowShareDmModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();
  const shareRef = useRef<HTMLDivElement>(null);

  const isAuthor = post.author.id === currentUserId;

  // Close share menu when clicking outside
  useEffect(() => {
    if (!showShareMenu) return;
    function handleClickOutside(e: MouseEvent) {
      if (shareRef.current && !shareRef.current.contains(e.target as Node)) {
        setShowShareMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showShareMenu]);

  async function handleLike() {
    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikeCount((c) => (wasLiked ? c - 1 : c + 1));

    startTransition(async () => {
      const result = await likePostAction(post.id);
      if ('error' in result) {
        setLiked(wasLiked);
        setLikeCount((c) => (wasLiked ? c + 1 : c - 1));
      } else {
        setLiked(result.liked);
      }
    });
  }

  async function handleRepost() {
    const wasReposted = reposted;
    setReposted(!wasReposted);
    setRepostCount((c) => (wasReposted ? c - 1 : c + 1));

    startTransition(async () => {
      const result = await repostPostAction(post.id);
      if ('error' in result) {
        setReposted(wasReposted);
        setRepostCount((c) => (wasReposted ? c + 1 : c - 1));
      } else {
        setReposted(result.reposted);
      }
    });
  }

  async function handleBookmark() {
    const wasBookmarked = bookmarked;
    setBookmarked(!wasBookmarked);
    startTransition(async () => {
      const result = await bookmarkPostAction(post.id);
      if ('error' in result) setBookmarked(wasBookmarked);
      else setBookmarked(result.bookmarked);
    });
  }

  async function handleCopyLink() {
    await navigator.clipboard.writeText(`${window.location.origin}/posts/${post.id}`);
    setCopied(true);
    setShowShareMenu(false);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleShareDm() {
    setShowShareMenu(false);
    setShowShareDmModal(true);
  }

  async function handleDelete() {
    if (!confirm('Deletar este post?')) return;
    startTransition(async () => {
      await deletePostAction(post.id);
    });
  }

  const createdAt = new Date(post.created_at).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });

  return (
    <article className="border-b border-gray-200 dark:border-gray-800 px-4 py-4 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
      <div className="flex gap-3">
        <Link href={`/profile/${post.author.user_name}`} className="shrink-0">
          <div className="h-10 w-10 rounded-full bg-sky-100 dark:bg-sky-900 overflow-hidden flex items-center justify-center">
            {post.author.avatar_url ? (
              <img src={post.author.avatar_url} alt={post.author.user_name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-sky-500 font-bold text-sm">
                {post.author.user_name[0].toUpperCase()}
              </span>
            )}
          </div>
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 min-w-0">
              <Link
                href={`/profile/${post.author.user_name}`}
                className="font-bold text-gray-900 dark:text-gray-100 hover:underline truncate"
              >
                {post.author.user_name}
              </Link>
              <span className="text-gray-400 text-sm shrink-0">· {createdAt}</span>
            </div>

            {isAuthor && (
              <button
                onClick={handleDelete}
                disabled={isPending}
                className="text-gray-400 hover:text-red-500 transition-colors p-1 shrink-0"
                title="Deletar post"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            )}
          </div>

          <p className="mt-1 text-[15px] text-gray-900 dark:text-gray-100 whitespace-pre-wrap break-words">
            {post.content}
          </p>

          {post.image_url && (
            <div className="mt-3 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
              <img
                src={post.image_url}
                alt="Imagem do post"
                className="w-full max-h-80 object-cover"
              />
            </div>
          )}

          <div className="mt-3 flex items-center gap-5">
            <button
              onClick={handleLike}
              disabled={isPending}
              className={`flex items-center gap-1.5 text-sm transition-colors ${
                liked ? 'text-pink-500' : 'text-gray-400 hover:text-pink-500'
              }`}
            >
              <HeartIcon className="h-5 w-5" filled={liked} />
              <span>{likeCount}</span>
            </button>

            <button
              onClick={handleRepost}
              disabled={isPending}
              className={`flex items-center gap-1.5 text-sm transition-colors ${
                reposted ? 'text-green-500' : 'text-gray-400 hover:text-green-500'
              }`}
            >
              <RepostIcon className="h-5 w-5" />
              <span>{repostCount}</span>
            </button>

            <Link
              href={`/posts/${post.id}`}
              className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-sky-500 transition-colors"
            >
              <CommentIcon className="h-5 w-5" />
              <span>{replyCount}</span>
            </Link>

            <button
              onClick={handleBookmark}
              disabled={isPending}
              className={`flex items-center gap-1.5 text-sm transition-colors ml-auto ${
                bookmarked ? 'text-sky-500' : 'text-gray-400 hover:text-sky-500'
              }`}
              title={bookmarked ? 'Remover dos salvos' : 'Salvar post'}
            >
              <BookmarkIcon className="h-5 w-5" filled={bookmarked} />
            </button>

            {/* Share dropdown */}
            <div ref={shareRef} className="relative">
              <button
                onClick={() => setShowShareMenu((v) => !v)}
                className={`flex items-center gap-1.5 text-sm transition-colors ${
                  copied ? 'text-green-500' : 'text-gray-400 hover:text-sky-500'
                }`}
                title="Compartilhar"
              >
                {copied ? <CheckIcon className="h-5 w-5" /> : <ShareIcon className="h-5 w-5" />}
              </button>

              {showShareMenu && (
                <div className="absolute bottom-8 right-0 z-20 w-48 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg overflow-hidden">
                  <button
                    onClick={handleCopyLink}
                    className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <LinkIcon className="h-4 w-4 shrink-0" />
                    Copiar link
                  </button>
                  <button
                    onClick={handleShareDm}
                    className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <ShareDmIcon className="h-4 w-4 shrink-0" />
                    Enviar por DM
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showShareDmModal && (
        <ShareDmModal postId={post.id} onClose={() => setShowShareDmModal(false)} />
      )}
    </article>
  );
}

function CommentIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
    </svg>
  );
}

function HeartIcon({ className, filled }: { className?: string; filled: boolean }) {
  return filled ? (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  ) : (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
    </svg>
  );
}

function RepostIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3l-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3l-3 3" />
    </svg>
  );
}

function BookmarkIcon({ className, filled }: { className?: string; filled: boolean }) {
  return filled ? (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path fillRule="evenodd" d="M6.32 2.577a49.255 49.255 0 0111.36 0c1.497.174 2.57 1.46 2.57 2.93V21a.75.75 0 01-1.085.67L12 18.089l-7.165 3.583A.75.75 0 013.75 21V5.507c0-1.47 1.073-2.756 2.57-2.93z" clipRule="evenodd" />
    </svg>
  ) : (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
    </svg>
  );
}

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
  );
}

function ShareIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}

function LinkIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
    </svg>
  );
}

function ShareDmIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
    </svg>
  );
}
