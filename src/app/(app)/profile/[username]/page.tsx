import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser, getToken } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import PostCard from '@/components/post-card';
import FollowButton from '@/components/follow-button';
import AvatarUpload, { BannerUpload } from '@/components/avatar-upload';
import type { User, Post } from '@/types';

interface Props {
  params: { username: string };
}

export const dynamic = 'force-dynamic';

export default async function ProfilePage({ params }: Props) {
  const token = getToken()!;
  const currentUser = getCurrentUser()!;

  let profile: User | undefined;
  let userPosts: Post[] = [];
  let canMessage = false;

  try {
    profile = await apiFetch<User>(`/users/${params.username}`, {
      token,
      tags: [`user-${params.username}`],
    });
    userPosts = await apiFetch<Post[]>(`/users/${profile.id}/posts`, {
      token,
      tags: [`user-posts-${profile.id}`],
    }).catch(() => []);
  } catch {
    notFound();
  }

  if (!profile) notFound();

  const isOwnProfile = profile.id === currentUser.id;

  if (!isOwnProfile) {
    try {
      const eligible = await apiFetch<Array<{ id: string }>>('/dms/eligible', { token });
      canMessage = eligible.some((u) => u.id === profile!.id);
    } catch {
      canMessage = false;
    }
  }

  return (
    <div>
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-200 dark:border-gray-800 px-4 py-3">
        <h1 className="text-xl font-bold">{profile.user_name}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">{profile._count?.posts ?? 0} posts</p>
      </header>

      {/* Banner */}
      {isOwnProfile ? (
        <BannerUpload>
          <div className="h-36 bg-sky-100 dark:bg-sky-950 overflow-hidden">
            {profile.banner_url ? (
              <img src={profile.banner_url} alt="Capa" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full" />
            )}
          </div>
        </BannerUpload>
      ) : (
        <div className="h-36 bg-sky-100 dark:bg-sky-950 overflow-hidden">
          {profile.banner_url && (
            <img src={profile.banner_url} alt="Capa" className="w-full h-full object-cover" />
          )}
        </div>
      )}

      <div className="px-4 pb-4">
        <div className="flex items-end justify-between -mt-10 mb-4">
          {/* Avatar */}
          {isOwnProfile ? (
            <AvatarUpload type="avatar">
              <div className="h-20 w-20 rounded-full bg-sky-500 border-4 border-white dark:border-gray-950 overflow-hidden flex items-center justify-center">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt={profile.user_name} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-white text-3xl font-bold">
                    {profile.user_name[0].toUpperCase()}
                  </span>
                )}
              </div>
            </AvatarUpload>
          ) : (
            <div className="h-20 w-20 rounded-full bg-sky-500 border-4 border-white dark:border-gray-950 overflow-hidden flex items-center justify-center">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.user_name} className="h-full w-full object-cover" />
              ) : (
                <span className="text-white text-3xl font-bold">
                  {profile.user_name[0].toUpperCase()}
                </span>
              )}
            </div>
          )}

          {!isOwnProfile && (
            <div className="flex items-center gap-2">
              {canMessage && (
                <Link
                  href={`/messages/${profile.id}`}
                  className="flex items-center gap-1.5 rounded-full border border-sky-500 px-4 py-1.5 text-sm font-semibold text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950 transition-colors"
                >
                  Mensagem
                </Link>
              )}
              <FollowButton targetId={profile.id} />
            </div>
          )}
        </div>

        <h2 className="text-xl font-bold">@{profile.user_name}</h2>
        <p className="text-gray-500 text-sm">{profile.email}</p>

        <div className="flex gap-5 mt-3 text-sm">
          <span>
            <strong className="text-gray-900 dark:text-gray-100">{profile._count?.following ?? 0}</strong>{' '}
            <span className="text-gray-500 dark:text-gray-400">Seguindo</span>
          </span>
          <span>
            <strong className="text-gray-900 dark:text-gray-100">{profile._count?.followers ?? 0}</strong>{' '}
            <span className="text-gray-500 dark:text-gray-400">Seguidores</span>
          </span>
        </div>
      </div>

      <div className="border-t border-gray-200 dark:border-gray-800">
        {userPosts.length === 0 ? (
          <div className="py-16 text-center text-gray-400">
            <p className="font-semibold">Nenhum post ainda</p>
          </div>
        ) : (
          userPosts.map((post) => (
            <PostCard key={post.id} post={post} currentUserId={currentUser.id} />
          ))
        )}
      </div>
    </div>
  );
}
