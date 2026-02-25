'use client';

import { useState } from 'react';

interface Props {
  onSend: (content?: string, postId?: string) => void;
  isPending: boolean;
  pendingPostId?: string;
  onClearPost: () => void;
}

export default function MessageInput({ onSend, isPending, pendingPostId, onClearPost }: Props) {
  const [text, setText] = useState('');

  function handleSubmit() {
    const trimmed = text.trim();
    if (!trimmed && !pendingPostId) return;
    onSend(trimmed || undefined, pendingPostId);
    setText('');
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  const canSend = !isPending && (text.trim().length > 0 || !!pendingPostId);

  return (
    <div className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-3 flex flex-col gap-2">
      {/* Attached post badge */}
      {pendingPostId && (
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950 border border-sky-200 dark:border-sky-800 text-sm text-sky-700 dark:text-sky-300">
          <span className="text-xs">📎 Post anexado</span>
          <button
            onClick={onClearPost}
            className="ml-auto text-sky-400 hover:text-sky-600 dark:hover:text-sky-200 transition-colors"
            aria-label="Remover post anexado"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escreva uma mensagem… (Enter para enviar)"
          rows={1}
          disabled={isPending}
          className="flex-1 resize-none rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500 max-h-32 overflow-y-auto disabled:opacity-60"
        />

        <button
          onClick={handleSubmit}
          disabled={!canSend}
          aria-label="Enviar mensagem"
          className="flex items-center justify-center h-10 w-10 rounded-full bg-sky-500 text-white transition-colors hover:bg-sky-600 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
        >
          <SendIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

function SendIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.269 20.876L5.999 12zm0 0h7.5" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
