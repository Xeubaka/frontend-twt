'use client';

import { useState, useEffect } from 'react';
import {
  getEligibleRecipientsAction,
  sendMessageAction,
  type EligibleUser,
} from '@/actions/messages';

interface Props {
  postId: string;
  onClose: () => void;
}

type State = 'idle' | 'sending' | 'sent' | 'error';

export default function ShareDmModal({ postId, onClose }: Props) {
  const [users, setUsers] = useState<EligibleUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [state, setState] = useState<Record<string, State>>({});

  useEffect(() => {
    getEligibleRecipientsAction().then((data) => {
      setUsers(data);
      setLoading(false);
    });
  }, []);

  const filtered = users.filter((u) =>
    u.user_name.toLowerCase().includes(search.toLowerCase()),
  );

  async function handleSend(user: EligibleUser) {
    if (state[user.id] === 'sending' || state[user.id] === 'sent') return;

    setState((prev) => ({ ...prev, [user.id]: 'sending' }));
    const result = await sendMessageAction(user.id, undefined, postId);

    if ('error' in result) {
      setState((prev) => ({ ...prev, [user.id]: 'error' }));
    } else {
      setState((prev) => ({ ...prev, [user.id]: 'sent' }));
      setSentTo(user.user_name);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 dark:bg-black/70"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="relative w-full max-w-sm rounded-2xl bg-white dark:bg-gray-900 shadow-xl flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <h2 className="font-bold text-gray-900 dark:text-gray-100">Enviar post por DM</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            aria-label="Fechar"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Success banner */}
        {sentTo && (
          <div className="mx-4 mt-3 rounded-xl bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 px-4 py-2 text-sm text-green-700 dark:text-green-300">
            Post enviado para @{sentTo}!
          </div>
        )}

        {/* Search */}
        <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar usuário…"
            autoFocus
            className="w-full rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        {/* User list */}
        <div className="overflow-y-auto flex-1">
          {loading ? (
            <div className="py-12 text-center text-gray-400 text-sm">Carregando…</div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm">
              {users.length === 0
                ? 'Nenhum seguidor mútuo para enviar.'
                : 'Nenhum usuário corresponde à busca.'}
            </div>
          ) : (
            filtered.map((user) => {
              const s = state[user.id] ?? 'idle';
              const sent = s === 'sent';
              return (
                <div
                  key={user.id}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="h-10 w-10 rounded-full bg-sky-100 dark:bg-sky-900 overflow-hidden flex items-center justify-center shrink-0">
                    {user.avatar_url ? (
                      <img src={user.avatar_url} alt={user.user_name} className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-sky-500 font-bold text-sm">
                        {user.user_name[0].toUpperCase()}
                      </span>
                    )}
                  </div>
                  <span className="flex-1 font-medium text-gray-900 dark:text-gray-100 text-sm">
                    @{user.user_name}
                  </span>
                  <button
                    onClick={() => handleSend(user)}
                    disabled={s === 'sending' || sent}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      sent
                        ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                        : s === 'error'
                        ? 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300 hover:bg-red-200'
                        : 'bg-sky-500 text-white hover:bg-sky-600 disabled:opacity-50'
                    }`}
                  >
                    {sent ? 'Enviado ✓' : s === 'sending' ? '…' : s === 'error' ? 'Tentar novamente' : 'Enviar'}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
