import { Home, LayoutGrid, MessageCircle, PlusSquare, User } from 'lucide-react';
import { AppPage } from '../types/rental';

interface BottomNavProps {
  activePage: AppPage;
  unreadChatCount: number;
  isHidden?: boolean;
  onGoHome: () => void;
  onOpenChats: () => void;
  onOpenPost: () => void;
  onOpenMyAds: () => void;
  onOpenProfile: () => void;
}

export function BottomNav({
  activePage,
  unreadChatCount,
  isHidden = false,
  onGoHome,
  onOpenChats,
  onOpenPost,
  onOpenMyAds,
  onOpenProfile,
}: BottomNavProps) {
  if (isHidden) return null;

  const isHomeActive = activePage === 'home';
  const isChatsActive = activePage === 'chats';
  const isMyAdsActive = activePage === 'my-ads';
  const isProfileActive = activePage === 'profile';

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#E2E8F0] bg-white/95 backdrop-blur-md transition-colors dark:border-[#334155] dark:bg-[#1E293B]/95 md:hidden"
    >
      <div className="grid h-16 grid-cols-5 items-center px-1">
        <button
          type="button"
          onClick={onGoHome}
          aria-current={isHomeActive ? 'page' : undefined}
          className={`flex h-full min-h-[44px] min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
            isHomeActive
              ? 'text-[#2563EB] dark:text-blue-400'
              : 'text-[#64748B] dark:text-[#CBD5E1]'
          }`}
        >
          <Home className="h-[19px] w-[19px] shrink-0" strokeWidth={isHomeActive ? 2.4 : 1.9} />
          <span className="truncate">Home</span>
        </button>

        <button
          type="button"
          onClick={onOpenChats}
          aria-current={isChatsActive ? 'page' : undefined}
          className={`relative flex h-full min-h-[44px] min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
            isChatsActive
              ? 'text-[#2563EB] dark:text-blue-400'
              : 'text-[#64748B] dark:text-[#CBD5E1]'
          }`}
        >
          <span className="relative flex items-center justify-center">
            <MessageCircle
              className="h-[19px] w-[19px] shrink-0"
              strokeWidth={isChatsActive ? 2.4 : 1.9}
            />
            {unreadChatCount > 0 && (
              <span
                aria-label={`${unreadChatCount} unread conversations`}
                className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white tabular-nums"
              >
                {unreadChatCount > 99 ? '99+' : unreadChatCount}
              </span>
            )}
          </span>
          <span className="truncate">Chats</span>
        </button>

        <button
          type="button"
          onClick={onOpenPost}
          className="flex h-full min-h-[44px] min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium text-[#0F172A] transition-colors active:text-[#2563EB] dark:text-[#F8FAFC] whitespace-nowrap"
        >
          <PlusSquare
            className="h-[19px] w-[19px] shrink-0 text-[#2563EB] dark:text-blue-400"
            strokeWidth={2.2}
          />
          <span className="truncate">Post</span>
        </button>

        <button
          type="button"
          onClick={onOpenMyAds}
          aria-current={isMyAdsActive ? 'page' : undefined}
          className={`flex h-full min-h-[44px] min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
            isMyAdsActive
              ? 'text-[#2563EB] dark:text-blue-400'
              : 'text-[#64748B] dark:text-[#CBD5E1]'
          }`}
        >
          <LayoutGrid
            className="h-[19px] w-[19px] shrink-0"
            strokeWidth={isMyAdsActive ? 2.4 : 1.9}
          />
          <span className="truncate">My Ads</span>
        </button>

        <button
          type="button"
          onClick={onOpenProfile}
          aria-current={isProfileActive ? 'page' : undefined}
          className={`flex h-full min-h-[44px] min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
            isProfileActive
              ? 'text-[#2563EB] dark:text-blue-400'
              : 'text-[#64748B] dark:text-[#CBD5E1]'
          }`}
        >
          <User
            className="h-[19px] w-[19px] shrink-0"
            strokeWidth={isProfileActive ? 2.4 : 1.9}
          />
          <span className="truncate">Profile</span>
        </button>
      </div>
    </nav>
  );
}
