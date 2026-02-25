'use client';

import { useFormState, useFormStatus } from 'react-dom';
import Link from 'next/link';
import { registerAction } from '@/actions/auth';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-sky-500 py-2.5 text-sm font-bold text-white hover:bg-sky-600 transition-colors disabled:opacity-60"
    >
      {pending ? 'Criando conta…' : 'Criar conta'}
    </button>
  );
}

export default function RegisterPage() {
  const [state, formAction] = useFormState(registerAction, undefined);

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 text-center">
        <span className="text-4xl font-black text-sky-500">Codecon</span>
        <p className="mt-2 text-gray-500 dark:text-gray-400">Crie sua conta</p>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8">
        <form action={formAction} className="space-y-5">
          {state?.error && (
            <div className="rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 p-3 text-sm text-red-600 dark:text-red-400">
              {state.error}
            </div>
          )}

          <div>
            <label htmlFor="user_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Nome de usuário
            </label>
            <input
              id="user_name"
              name="user_name"
              type="text"
              required
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-4 py-2.5 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900 transition-all"
              placeholder="@seunome"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              E-mail
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-4 py-2.5 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900 transition-all"
              placeholder="seu@email.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Senha <span className="text-gray-400 dark:text-gray-500 font-normal">(mínimo 6 caracteres)</span>
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-4 py-2.5 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900 transition-all"
              placeholder="••••••••"
            />
          </div>

          <SubmitButton />
        </form>
      </div>

      <p className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
        Já tem uma conta?{' '}
        <Link href="/login" className="font-medium text-sky-500 hover:underline">
          Entrar
        </Link>
      </p>
    </div>
  );
}
