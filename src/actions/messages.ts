'use server';

import { apiFetch, ApiError } from '@/lib/api';
import { getToken } from '@/lib/auth';
import type { Conversation, DirectMessage } from '@/types';

export interface EligibleUser {
  id: string;
  user_name: string;
  avatar_url?: string | null;
}

export async function getConversationsAction(): Promise<Conversation[]> {
  const token = getToken();
  if (!token) return [];
  try {
    return await apiFetch<Conversation[]>('/dms', { token });
  } catch {
    return [];
  }
}

export async function getMessagesAction(conversationId: string): Promise<DirectMessage[]> {
  const token = getToken();
  if (!token) return [];
  try {
    return await apiFetch<DirectMessage[]>(`/dms/${conversationId}/messages`, { token });
  } catch {
    return [];
  }
}

export async function sendMessageAction(
  recipientId: string,
  content?: string,
  postId?: string,
): Promise<{ message: DirectMessage } | { error: string }> {
  const token = getToken();
  if (!token) return { error: 'Não autenticado.' };
  try {
    const message = await apiFetch<DirectMessage>(`/dms/${recipientId}`, {
      method: 'POST',
      token,
      body: JSON.stringify({ content, post_id: postId }),
    });
    return { message };
  } catch (err) {
    if (err instanceof ApiError) return { error: err.message };
    return { error: 'Erro ao enviar mensagem.' };
  }
}

export async function markReadAction(conversationId: string): Promise<void> {
  const token = getToken();
  if (!token) return;
  try {
    await apiFetch(`/dms/${conversationId}/read`, { method: 'PATCH', token });
  } catch {
    // ignore
  }
}

export async function getUnreadDmsAction(): Promise<number> {
  const token = getToken();
  if (!token) return 0;
  try {
    const result = await apiFetch<{ count: number }>('/dms/unread-count', { token });
    return result.count;
  } catch {
    return 0;
  }
}

export async function getEligibleRecipientsAction(): Promise<EligibleUser[]> {
  const token = getToken();
  if (!token) return [];
  try {
    return await apiFetch<EligibleUser[]>('/dms/eligible', { token });
  } catch {
    return [];
  }
}
