'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { apiFetch, ApiError } from '@/lib/api';
import { getToken } from '@/lib/auth';
import type { Post } from '@/types';

export async function createPostAction(_: unknown, formData: FormData) {
  const content = formData.get('content') as string;
  const imageFile = formData.get('image') as File | null;
  const token = getToken();

  if (!token) return { error: 'Não autenticado.' };
  if (!content?.trim()) return { error: 'Conteúdo não pode ser vazio.' };
  if (content.length > 280) return { error: 'Máximo de 280 caracteres.' };

  try {
    const fd = new FormData();
    fd.append('content', content);
    if (imageFile && imageFile.size > 0) fd.append('image', imageFile);

    await apiFetch<Post>('/posts', { method: 'POST', body: fd, token });

    revalidateTag('feed');
    revalidatePath('/');
  } catch (err) {
    if (err instanceof ApiError) return { error: err.message };
    return { error: 'Erro ao publicar post.' };
  }

  return { success: true };
}

export async function deletePostAction(postId: string) {
  const token = getToken();
  if (!token) return { error: 'Não autenticado.' };

  try {
    await apiFetch(`/posts/${postId}`, { method: 'DELETE', token });
    revalidateTag('feed');
    revalidatePath('/');
  } catch (err) {
    if (err instanceof ApiError) return { error: err.message };
    return { error: 'Erro ao deletar post.' };
  }

  return { success: true };
}

export async function createCommentAction(_: unknown, formData: FormData) {
  const content = formData.get('content') as string;
  const postId = formData.get('postId') as string;
  const token = getToken();

  if (!token) return { error: 'Não autenticado.' };
  if (!content?.trim()) return { error: 'Comentário não pode ser vazio.' };
  if (content.length > 280) return { error: 'Máximo de 280 caracteres.' };

  try {
    const fd = new FormData();
    fd.append('content', content);

    await apiFetch<Post>(`/posts/${postId}/comments`, { method: 'POST', body: fd, token });

    revalidateTag(`post-${postId}`);
    revalidatePath(`/posts/${postId}`);
  } catch (err) {
    if (err instanceof ApiError) return { error: err.message };
    return { error: 'Erro ao comentar.' };
  }

  return { success: true };
}

export async function getFeedAction(userId: string): Promise<Post[]> {
  const token = getToken();
  if (!token) return [];
  try {
    return await apiFetch<Post[]>(`/users/${userId}/feed`, { token });
  } catch {
    return [];
  }
}

export async function getExploreAction(): Promise<Post[]> {
  const token = getToken();
  if (!token) return [];
  try {
    return await apiFetch<Post[]>('/posts/explore', { token });
  } catch {
    return [];
  }
}
