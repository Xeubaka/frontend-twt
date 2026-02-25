'use server';

import { redirect } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api';
import { setToken, clearToken } from '@/lib/auth';

export async function registerAction(_: unknown, formData: FormData) {
  const user_name = formData.get('user_name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  try {
    const data = await apiFetch<{ access_token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ user_name, email, password }),
    });
    setToken(data.access_token);
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message };
    }
    return { error: 'Erro inesperado. Tente novamente.' };
  }

  redirect('/');
}

export async function loginAction(_: unknown, formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  try {
    const data = await apiFetch<{ access_token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(data.access_token);
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message };
    }
    return { error: 'Credenciais inválidas.' };
  }

  redirect('/');
}

export async function logoutAction() {
  clearToken();
  redirect('/login');
}
