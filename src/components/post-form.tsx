'use client';

import { useRef, useEffect, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createPostAction } from '@/actions/posts';

const LIMIT = 280;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-sky-500 px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-sky-600 disabled:opacity-60"
    >
      {pending ? 'Publicando…' : 'Publicar'}
    </button>
  );
}

interface PostFormProps {
  userInitial?: string;
  avatarUrl?: string | null;
}

export default function PostForm({ userInitial = '?', avatarUrl }: PostFormProps) {
  const [state, formAction] = useFormState(createPostAction, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
      setImagePreview(null);
      setCharCount(0);
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    }
  }, [state]);

  function handleInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
    setCharCount(e.target.value.length);
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) { setImagePreview(null); return; }
    setImagePreview(URL.createObjectURL(file));
  }

  function removeImage() {
    setImagePreview(null);
    if (imageInputRef.current) imageInputRef.current.value = '';
  }

  const remaining = LIMIT - charCount;

  return (
    <form ref={formRef} action={formAction} encType="multipart/form-data" className="border-b border-gray-200 dark:border-gray-800 px-4 py-4">
      <div className="flex gap-3">
        <div className="h-10 w-10 shrink-0 rounded-full bg-sky-100 dark:bg-sky-900 overflow-hidden flex items-center justify-center">
          {avatarUrl ? (
            <img src={avatarUrl} alt="avatar" className="h-full w-full object-cover" />
          ) : (
            <span className="text-sky-500 font-bold text-sm">{userInitial.toUpperCase()}</span>
          )}
        </div>

        <div className="flex-1">
          <textarea
            ref={textareaRef}
            name="content"
            placeholder="O que está acontecendo?"
            rows={2}
            maxLength={LIMIT}
            required
            onChange={handleInput}
            className="w-full resize-none bg-transparent text-[17px] placeholder-gray-400 outline-none dark:text-gray-100"
          />

          {imagePreview && (
            <div className="relative mt-2 rounded-xl overflow-hidden">
              <img src={imagePreview} alt="preview" className="max-h-64 w-full object-cover rounded-xl" />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1 hover:bg-black/80"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>
          )}

          {state && 'error' in state && (
            <p className="mt-2 text-sm text-red-500">{state.error}</p>
          )}

          <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800 pt-3 mt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="text-sky-500 hover:text-sky-600 transition-colors p-1 rounded-full hover:bg-sky-50 dark:hover:bg-sky-950"
                title="Adicionar imagem"
              >
                <ImageIcon className="h-5 w-5" />
              </button>
              <input
                ref={imageInputRef}
                name="image"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
              <span className={`text-sm ${remaining < 20 ? 'text-red-400' : 'text-gray-400'}`}>
                {remaining < 50 ? remaining : ''}
              </span>
            </div>
            <SubmitButton />
          </div>
        </div>
      </div>
    </form>
  );
}

function ImageIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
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
