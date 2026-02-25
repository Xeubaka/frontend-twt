'use client';

import { useRef, useEffect } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createCommentAction } from '@/actions/posts';

const LIMIT = 280;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-sky-500 px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-sky-600 disabled:opacity-60"
    >
      {pending ? 'Enviando…' : 'Responder'}
    </button>
  );
}

interface CommentFormProps {
  postId: string;
}

export default function CommentForm({ postId }: CommentFormProps) {
  const [state, formAction] = useFormState(createCommentAction, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state && 'success' in state && state.success) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="border-b border-gray-200 dark:border-gray-800 px-4 py-4">
      <input type="hidden" name="postId" value={postId} />

      <div className="flex gap-3">
        <div className="h-10 w-10 shrink-0 rounded-full bg-sky-100 dark:bg-sky-900 flex items-center justify-center">
          <span className="text-sky-500 font-bold text-sm">V</span>
        </div>

        <div className="flex-1">
          <textarea
            name="content"
            placeholder="Escreva sua resposta…"
            rows={2}
            maxLength={LIMIT}
            required
            className="w-full resize-none bg-transparent text-[15px] placeholder-gray-400 outline-none"
          />

          {state && 'error' in state && (
            <p className="mb-2 text-sm text-red-500">{state.error}</p>
          )}

          <div className="flex justify-end border-t border-gray-100 dark:border-gray-800 pt-3">
            <SubmitButton />
          </div>
        </div>
      </div>
    </form>
  );
}