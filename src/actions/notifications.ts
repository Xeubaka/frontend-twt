'use server';

import { apiFetch } from '@/lib/api';
import { getToken } from '@/lib/auth';
import type { Notification } from '@/types';

export async function getUnreadCountAction(): Promise<number> {
  const token = getToken();
  if (!token) return 0;
  try {
    const result = await apiFetch<{ count: number }>('/notifications/unread-count', { token });
    return result.count;
  } catch {
    return 0;
  }
}

export async function getNotificationsAction(): Promise<Notification[]> {
  const token = getToken();
  if (!token) return [];
  try {
    return await apiFetch<Notification[]>('/notifications', { token });
  } catch {
    return [];
  }
}

export async function markAllReadAction() {
  const token = getToken();
  if (!token) return;
  try {
    await apiFetch('/notifications/read', { method: 'PATCH', token });
  } catch {
    // ignore
  }
}
