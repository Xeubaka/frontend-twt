'use server';

import { revalidatePath } from 'next/cache';
import { apiFetch, ApiError } from '@/lib/api';
import { getToken } from '@/lib/auth';

export async function searchUsersAction(query: string): Promise<{ id: string; user_name: string; avatar_url?: string | null }[]> {
  if (!query.trim()) return [];
  const token = getToken();
  try {
    return await apiFetch<{ id: string; user_name: string; avatar_url?: string | null }[]>(
      `/users/search?q=${encodeURIComponent(query)}`,
      { token },
    );
  } catch {
    return [];
  }
}

export async function uploadAvatarAction(formData: FormData) {
  const token = getToken();
  if (!token) return { error: 'Não autenticado.' };

  const file = formData.get('avatar') as File;
  if (!file || file.size === 0) return { error: 'Nenhum arquivo selecionado.' };

  const fd = new FormData();
  fd.append('file', file);

  try {
    const result = await apiFetch<{ id: string; avatar_url: string }>('/users/me/avatar', {
      method: 'POST',
      body: fd,
      token,
    });
    revalidatePath('/profile/[username]', 'page');
    return { success: true, avatar_url: result.avatar_url };
  } catch (err) {
    if (err instanceof ApiError) return { error: err.message };
    return { error: 'Erro ao fazer upload do avatar.' };
  }
}

export async function uploadBannerAction(formData: FormData) {
  const token = getToken();
  if (!token) return { error: 'Não autenticado.' };

  const file = formData.get('banner') as File;
  if (!file || file.size === 0) return { error: 'Nenhum arquivo selecionado.' };

  const fd = new FormData();
  fd.append('file', file);

  try {
    const result = await apiFetch<{ id: string; banner_url: string }>('/users/me/banner', {
      method: 'POST',
      body: fd,
      token,
    });
    revalidatePath('/profile/[username]', 'page');
    return { success: true, banner_url: result.banner_url };
  } catch (err) {
    if (err instanceof ApiError) return { error: err.message };
    return { error: 'Erro ao fazer upload da capa.' };
  }
}
