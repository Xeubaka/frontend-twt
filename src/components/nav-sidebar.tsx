'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logoutAction } from '@/actions/auth';
import { getUnreadCountAction } from '@/actions/notifications';
import { getUnreadDmsAction } from '@/actions/messages';
import { useTheme } from './theme-provider';

interface NavSidebarProps {
  userId: string;
  userName: string;
  avatarUrl?: string | null;
}

export default function NavSidebar({ userId, userName, avatarUrl }: NavSidebarProps) {
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadDms, setUnreadDms] = useState(0);
  const { theme, toggleTheme } = useTheme();

  const profileHref = `/profile/${userName || userId}`;

  useEffect(() => {
    getUnreadCountAction().then(setUnreadCount);
    getUnreadDmsAction().then(setUnreadDms);

    const interval = setInterval(() => {
      getUnreadCountAction().then(setUnreadCount);
      getUnreadDmsAction().then(setUnreadDms);
    }, 30000);

    return () => clearInterval(interval);
  }, [pathname]);

  const links = [
    { href: '/', label: 'Início', icon: HomeIcon, badge: 0 },
    { href: '/messages', label: 'Mensagens', icon: MessageIcon, badge: unreadDms },
    { href: '/notifications', label: 'Notificações', icon: BellIcon, badge: unreadCount },
    { href: '/bookmarks', label: 'Salvos', icon: BookmarkIcon, badge: 0 },
    { href: profileHref, label: 'Perfil', icon: UserIcon, badge: 0 },
  ];

  function isActive(href: string) {
    return pathname === href || (href !== '/' && pathname.startsWith(href));
  }

  return (
    <>
      {/* ── Sidebar lateral (sm+) ─────────────────────────────────────────── */}
      <aside className="hidden sm:flex sticky top-0 h-screen overflow-y-auto shrink-0 flex-col w-[68px] lg:w-64 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-2 lg:px-4 py-6">

        {/* Logo */}
        <Link href="/" className="mb-6 flex items-center justify-center lg:justify-start">
          <span className="hidden lg:block text-2xl font-black text-sky-500">Codecon</span>
          <span className="lg:hidden text-xl font-black text-sky-500">C</span>
        </Link>

        {/* Links de navegação */}
        <nav className="flex flex-col gap-1 flex-1">
          {links.map(({ href, label, icon: Icon, badge }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center justify-center lg:justify-start gap-3 rounded-full px-3 lg:px-4 py-3 text-[15px] font-medium transition-colors hover:bg-sky-50 dark:hover:bg-sky-950 hover:text-sky-500 ${
                  active ? 'text-sky-500 bg-sky-50 dark:bg-sky-950' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                <span className="relative shrink-0">
                  <Icon className="h-6 w-6" />
                  {badge > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-sky-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {badge > 9 ? '9+' : badge}
                    </span>
                  )}
                </span>
                <span className="hidden lg:inline">{label}</span>
              </Link>
            );
          })}

          {/* Toggle tema */}
          <button
            onClick={toggleTheme}
            className="flex items-center justify-center lg:justify-start gap-3 rounded-full px-3 lg:px-4 py-3 text-[15px] font-medium text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            {theme === 'dark' ? <SunIcon className="h-6 w-6 shrink-0" /> : <MoonIcon className="h-6 w-6 shrink-0" />}
            <span className="hidden lg:inline">{theme === 'dark' ? 'Tema claro' : 'Tema escuro'}</span>
          </button>
        </nav>

        {/* Rodapé: usuário + sair */}
        <div className="mt-auto pt-4 border-t border-gray-200 dark:border-gray-800">
          {/* Info do usuário — só em lg+ */}
          <div className="hidden lg:flex items-center gap-3 mb-3 px-2">
            <div className="h-9 w-9 rounded-full bg-sky-100 dark:bg-sky-900 flex items-center justify-center shrink-0 overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt={userName} className="h-full w-full object-cover" />
              ) : (
                <span className="text-sky-500 font-bold text-sm">{userName[0]?.toUpperCase()}</span>
              )}
            </div>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">@{userName}</span>
          </div>

          {/* Avatar compacto — só sm→lg */}
          <div className="flex lg:hidden justify-center mb-3">
            <div className="h-9 w-9 rounded-full bg-sky-100 dark:bg-sky-900 flex items-center justify-center overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt={userName} className="h-full w-full object-cover" />
              ) : (
                <span className="text-sky-500 font-bold text-sm">{userName[0]?.toUpperCase()}</span>
              )}
            </div>
          </div>

          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center justify-center lg:justify-start gap-3 rounded-full px-3 lg:px-4 py-3 text-[15px] font-medium text-gray-700 dark:text-gray-300 transition-colors hover:bg-red-50 dark:hover:bg-red-950 hover:text-red-500"
            >
              <LogoutIcon className="h-6 w-6 shrink-0" />
              <span className="hidden lg:inline">Sair</span>
            </button>
          </form>
        </div>
      </aside>

      {/* ── Bottom nav móvel (< sm) ───────────────────────────────────────── */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800 flex items-center justify-around px-1 py-1">
        {links.map(({ href, icon: Icon, badge }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center p-2 rounded-xl transition-colors ${
                active ? 'text-sky-500' : 'text-gray-500 hover:text-sky-500'
              }`}
            >
              <span className="relative">
                <Icon className="h-6 w-6" />
                {badge > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-sky-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {badge > 9 ? '9+' : badge}
                  </span>
                )}
              </span>
            </Link>
          );
        })}
        <button
          onClick={toggleTheme}
          className="flex flex-col items-center p-2 rounded-xl text-gray-500 hover:text-sky-500 transition-colors"
        >
          {theme === 'dark' ? <SunIcon className="h-6 w-6" /> : <MoonIcon className="h-6 w-6" />}
        </button>
      </nav>
    </>
  );
}

function HomeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  );
}

function BellIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
  );
}

function BookmarkIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
    </svg>
  );
}

function UserIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );
}

function LogoutIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  );
}

function MoonIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function SunIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  );
}

function MessageIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  );
}
