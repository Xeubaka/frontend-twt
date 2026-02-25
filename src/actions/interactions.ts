'use server';

import { revalidateTag } from 'next/cache';
import { apiFetch, ApiError } from '@/lib/api';
import { getToken } from '@/lib/auth';

export async function likePostAction(postId: string) {
  const token = getToken();
  if (!token) return { error: 'Não autenticado.' };

  try {
    await apiFetch(`/posts/${postId}/like`, { method: 'POST', token });
    revalidateTag('feed');
    return { liked: true };
  } catch (err) {
    if (err instanceof ApiError && err.status === 409) {
      // Já curtiu → descurtir
      await apiFetch(`/posts/${postId}/like`, { method: 'DELETE', token });
      revalidateTag('feed');
      return { liked: false };
    }
    return { error: 'Erro ao curtir post.' };
  }
}

export async function repostPostAction(postId: string) {
  const token = getToken();
  if (!token) return { error: 'Não autenticado.' };

  try {
    await apiFetch(`/posts/${postId}/repost`, { method: 'POST', token });
    revalidateTag('feed');
    return { reposted: true };
  } catch (err) {
    if (err instanceof ApiError && err.status === 409) {
      // Já repostou → remover
      await apiFetch(`/posts/${postId}/repost`, { method: 'DELETE', token });
      revalidateTag('feed');
      return { reposted: false };
    }
    return { error: 'Erro ao repostar.' };
  }
}

export async function followUserAction(targetId: string) {
  const token = getToken();
  if (!token) return { error: 'Não autenticado.' };

  try {
    await apiFetch(`/users/${targetId}/follow`, { method: 'POST', token });
    revalidateTag('feed');
    return { following: true };
  } catch (err) {
    if (err instanceof ApiError && err.status === 409) {
      // Já segue → unfollow
      await apiFetch(`/users/${targetId}/follow`, { method: 'DELETE', token });
      revalidateTag('feed');
      return { following: false };
    }
    return { error: 'Erro ao seguir usuário.' };
  }
}
