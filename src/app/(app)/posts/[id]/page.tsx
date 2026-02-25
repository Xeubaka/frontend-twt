import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser, getToken } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import PostCard from '@/components/post-card';
import CommentForm from '@/components/comment-form';
import type { Post } from '@/types';

interface Props {
  params: { id: string };
}

export const dynamic = 'force-dynamic';

export default async function PostDetailPage({ params }: Props) {
  const token = getToken()!;
  const currentUser = getCurrentUser()!;

  let post: Post | undefined;
  let comments: Post[] = [];

  try {
    [post, comments] = await Promise.all([
      apiFetch<Post>(`/posts/${params.id}`, { token, tags: [`post-${params.id}`] }),
      apiFetch<Post[]>(`/posts/${params.id}/comments`, { token, tags: [`post-${params.id}`] }).catch(() => []),
    ]);
  } catch {
    notFound();
  }

  if (!post) notFound();

  return (
    <div>
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex items-center gap-4">
        <Link href="/" className="text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 transition-colors">
          <BackIcon className="h-5 w-5" />
        </Link>
        <h1 className="text-xl font-bold">Post</h1>
      </header>

      {/* Post original */}
      <PostCard post={post} currentUserId={currentUser.id} />

      {/* Formulário de comentário */}
      <CommentForm postId={params.id} />

      {/* Comentários */}
      {comments.length === 0 ? (
        <div className="py-12 text-center text-gray-400">
          <p className="font-semibold">Nenhum comentário ainda</p>
          <p className="text-sm mt-1">Seja o primeiro a responder.</p>
        </div>
      ) : (
        <section>
          {comments.map((comment) => (
            <PostCard key={comment.id} post={comment} currentUserId={currentUser.id} />
          ))}
        </section>
      )}
    </div>
  );
}

function BackIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
    </svg>
  );
}