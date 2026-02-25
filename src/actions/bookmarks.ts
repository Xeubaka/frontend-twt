'use server';

import { apiFetch, ApiError } from '@/lib/api';
import { getToken } from '@/lib/auth';

export async function bookmarkPostAction(postId: string) {
  const token = getToken();
  if (!token) return { error: 'Não autenticado.' };

  try {
    await apiFetch(`/posts/${postId}/bookmark`, { method: 'POST', token });
    return { bookmarked: true };
  } catch (err) {
    if (err instanceof ApiError && err.status === 409) {
      await apiFetch(`/posts/${postId}/bookmark`, { method: 'DELETE', token });
      return { bookmarked: false };
    }
    return { error: 'Erro ao salvar post.' };
  }
}
