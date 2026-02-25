'use client';

import { useRef, useTransition } from 'react';
import { uploadAvatarAction, uploadBannerAction } from '@/actions/users';
import { useRouter } from 'next/navigation';

interface AvatarUploadProps {
  type: 'avatar' | 'banner';
  children: React.ReactNode;
}

export default function AvatarUpload({ type, children }: AvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append(type === 'avatar' ? 'avatar' : 'banner', file);

    startTransition(async () => {
      const action = type === 'avatar' ? uploadAvatarAction : uploadBannerAction;
      const result = await action(formData);
      if (!('error' in result)) {
        router.refresh();
      }
      if (inputRef.current) inputRef.current.value = '';
    });
  }

  return (
    <div
      className={`relative cursor-pointer group ${isPending ? 'opacity-60 pointer-events-none' : ''}`}
      onClick={() => inputRef.current?.click()}
    >
      {children}
      <div className="absolute inset-0 rounded-full flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
        {isPending ? (
          <span className="text-white text-xs">...</span>
        ) : (
          <CameraIcon className="h-6 w-6 text-white" />
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}

export function BannerUpload({ children }: { children: React.ReactNode }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('banner', file);

    startTransition(async () => {
      const result = await uploadBannerAction(formData);
      if (!('error' in result)) {
        router.refresh();
      }
      if (inputRef.current) inputRef.current.value = '';
    });
  }

  return (
    <div
      className={`relative cursor-pointer group ${isPending ? 'opacity-60 pointer-events-none' : ''}`}
      onClick={() => inputRef.current?.click()}
    >
      {children}
      <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
        {isPending ? (
          <span className="text-white text-sm">Enviando...</span>
        ) : (
          <div className="flex items-center gap-2 text-white">
            <CameraIcon className="h-5 w-5" />
            <span className="text-sm font-medium">Alterar capa</span>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}

function CameraIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}
