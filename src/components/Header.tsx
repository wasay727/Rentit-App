import { forwardRef } from 'react';
import { LayoutGrid, MessageCircle, Plus, Search, User, X } from 'lucide-react';
import { AppPage, CATEGORIES, CategoryFilter } from '../types/rental';
import { RentitLogo } from './RentitLogo';

interface HeaderProps {
  activePage: AppPage;
  searchQuery: string;
  unreadChatCount: number;
  onSearchChange: (val: string) => void;
  selectedCategory: CategoryFilter;
  onCategoryChange: (cat: CategoryFilter) => void;
  onResetHome: () => void;
  onOpenChats: () => void;
  onOpenMyAds: () => void;
  onOpenPostModal: () => void;
  onOpenProfile: () => void;
}

export const Header = forwardRef<HTMLInputElement, HeaderProps>(function Header(
  {
    activePage,
    searchQuery,
    unreadChatCount,
    onSearchChange,
    selectedCategory,
    onCategoryChange,
    onResetHome,
    onOpenChats,
    onOpenMyAds,
    onOpenPostModal,
    onOpenProfile,
  },
  searchInputRef
) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md transition-colors dark:border-[#334155] dark:bg-[#1E293B]/95">
      {/* Main top navigation bar */}
      <div className="mx-auto flex max-w-4xl items-center gap-2.5 px-3.5 py-2.5 sm:gap-4 sm:px-6">
        {/* Uploaded Option B logo mark */}
        <button
          type="button"
          onClick={onResetHome}
          title="Rentit Home"
          aria-label="Rentit home — reset filters"
          className="shrink-0 rounded-xl transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#1E293B]"
        >
          <RentitLogo size="sm" />
        </button>

        {/* Pill search bar */}
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B] dark:text-slate-400"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search cameras, drills, projectors..."
            aria-label="Search rental listings"
            className="h-10 w-full rounded-full border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-9 text-sm text-[#0F172A] placeholder:text-[#64748B] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:bg-[#0F172A]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              title="Clear search"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-slate-200/70 hover:text-[#0F172A] dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Right actions: Chats + My Ads + Profile (desktop) + Post Item */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenChats}
            aria-label="Chats inbox"
            title="Chats"
            aria-pressed={activePage === 'chats'}
            className={`relative hidden h-10 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors md:inline-flex whitespace-nowrap ${
              activePage === 'chats'
                ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-400'
                : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-800'
            }`}
          >
            <MessageCircle className="h-4 w-4" />
            <span className="hidden lg:inline">Chats</span>
            {unreadChatCount > 0 && (
              <span
                aria-label={`${unreadChatCount} unread conversations`}
                className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white tabular-nums"
              >
                {unreadChatCount > 99 ? '99+' : unreadChatCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenMyAds}
            aria-label="My Ads dashboard"
            title="My Ads"
            aria-pressed={activePage === 'my-ads'}
            className={`hidden h-10 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors md:inline-flex whitespace-nowrap ${
              activePage === 'my-ads'
                ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-400'
                : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-800'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span>My Ads</span>
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="My Account & Profile"
            title="Profile"
            aria-pressed={activePage === 'profile'}
            className={`hidden h-10 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors md:inline-flex whitespace-nowrap ${
              activePage === 'profile'
                ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-400'
                : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-800'
            }`}
          >
            <User className="h-4 w-4" />
            <span className="hidden lg:inline">Profile</span>
          </button>

          <button
            type="button"
            onClick={onOpenPostModal}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#2563EB] px-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#1D4ED8] sm:px-4 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span className="hidden sm:inline">Post Item</span>
            <span className="sm:hidden">Post</span>
          </button>
        </div>
      </div>

      {/* Category pills strip (shown on Home feed only) */}
      {activePage === 'home' && (
        <div className="border-t border-slate-100 dark:border-[#334155]">
          <nav
            aria-label="Rental categories"
            className="no-scrollbar touch-scroll mx-auto flex max-w-4xl items-center gap-2 overflow-x-auto px-3.5 py-2 scroll-smooth sm:px-6"
          >
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onCategoryChange(category)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-sm shadow-blue-600/15'
                      : 'bg-[#F8FAFC] text-slate-700 hover:bg-slate-200/70 hover:text-[#0F172A] dark:bg-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-slate-700 dark:hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
});
