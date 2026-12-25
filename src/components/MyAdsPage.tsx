import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  CalendarDays,
  ChevronDown,
  Eye,
  Package,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  MyAdsTab,
  RentalListing,
  sanitizeMyAdsTab,
} from '../types/rental';
import {
  formatPKR,
  formatShortDate,
} from '../utils/formatters';
import { ItemMedia } from './ItemMedia';

interface MyAdsPageProps {
  activeTab: MyAdsTab;
  onTabChange: (tab: MyAdsTab) => void;
  myListings: RentalListing[];
  savedListings: RentalListing[];
  resetVersion: number;
  onOpenPostModal: () => void;
  onBrowseListings: () => void;
  onViewAdOwner: (listing: RentalListing) => void;
  onViewListingWithCount: (listing: RentalListing) => void;
  onEditListing: (listing: RentalListing) => void;
  onOpenMarkRented: (listing: RentalListing, mode: 'mark' | 'edit') => void;
  onMarkAvailable: (listingId: string) => void;
  onDeleteListing: (id: string) => void;
  onToggleSave: (id: string) => void;
}

export function MyAdsPage({
  activeTab,
  onTabChange,
  myListings,
  savedListings,
  resetVersion,
  onOpenPostModal,
  onBrowseListings,
  onViewAdOwner,
  onViewListingWithCount,
  onEditListing,
  onOpenMarkRented,
  onMarkAvailable,
  onDeleteListing,
  onToggleSave,
}: MyAdsPageProps) {
  const safeTab = sanitizeMyAdsTab(activeTab);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [confirmDeleteAdId, setConfirmDeleteAdId] = useState<string | null>(null);

  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Partial<Record<MyAdsTab, HTMLButtonElement | null>>>({});

  const availableMyAds = myListings.filter((item) => item.isAvailable);
  const rentedMyAds = myListings.filter((item) => !item.isAvailable);

  // Scroll the active tab smoothly into view whenever safeTab changes
  useEffect(() => {
    const activeEl = tabRefs.current[safeTab];
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [safeTab]);

  // Close menus on reset or tab change
  useEffect(() => {
    setOpenMenuId(null);
    setConfirmDeleteAdId(null);
  }, [safeTab, resetVersion]);

  // Close Actions dropdown on outside click or Escape key
  useEffect(() => {
    if (!openMenuId) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenuId(null);
        setConfirmDeleteAdId(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenuId(null);
        setConfirmDeleteAdId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuId]);

  const tabs: { id: MyAdsTab; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: myListings.length },
    { id: 'available', label: 'Available', count: availableMyAds.length },
    { id: 'rented', label: 'Rented', count: rentedMyAds.length },
    { id: 'saved', label: 'Saved Listings', count: savedListings.length },
  ];

  const displayedAds =
    safeTab === 'available'
      ? availableMyAds
      : safeTab === 'rented'
        ? rentedMyAds
        : myListings;

  const isAdTab =
    safeTab === 'all' || safeTab === 'available' || safeTab === 'rented';

  return (
    <section
      aria-label="My Ads Dashboard"
      className="mx-auto w-full max-w-2xl pb-24 pt-5 md:pb-10"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          My Ads{' '}
          <span className="font-semibold text-[#64748B] tabular-nums dark:text-[#CBD5E1]">
            ({myListings.length})
          </span>
        </h1>

        <button
          type="button"
          onClick={onOpenPostModal}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#2563EB] px-4 text-xs font-semibold text-white shadow-sm shadow-blue-600/15 transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
          Post New Ad
        </button>
      </div>

      {/* Horizontal scrollable 4-tab bar (native touch swipe + right-edge fade hint) */}
      <div className="relative mt-4 w-full max-w-full">
        <div
          role="tablist"
          aria-label="My Ads sections"
          className="mobile-no-scrollbar touch-scroll flex flex-nowrap items-center gap-6 overflow-x-auto border-b border-slate-200 px-4 scroll-smooth dark:border-[#334155] sm:px-6"
        >
          {tabs.map((tab) => {
            const isActive = safeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange(tab.id)}
                className={`shrink-0 whitespace-nowrap border-b-2 pb-3 pt-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'border-[#2563EB] text-[#2563EB] dark:border-blue-500 dark:text-blue-400'
                    : 'border-transparent text-slate-600 hover:text-[#0F172A] dark:text-[#CBD5E1] dark:hover:text-white'
                }`}
              >
                {tab.label}{' '}
                <span
                  className={`text-xs tabular-nums ${
                    isActive
                      ? 'text-[#2563EB] dark:text-blue-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 top-0 w-8 bg-gradient-to-l from-white to-transparent dark:from-slate-900"
        />
      </div>

      {/* Tab Content */}
      <div className="mt-5 px-4 sm:px-6" role="tabpanel">
        {/* ALL / AVAILABLE / RENTED AD TABS */}
        {isAdTab && (
          <>
            {displayedAds.length === 0 ? (
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-6 py-12 text-center dark:border-[#334155] dark:bg-[#1E293B]">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white text-[#2563EB] shadow-sm dark:border-[#334155] dark:bg-[#0F172A] dark:text-blue-400">
                  {safeTab === 'rented' ? (
                    <CalendarDays className="h-6 w-6" strokeWidth={1.9} />
                  ) : (
                    <Package className="h-6 w-6" strokeWidth={1.9} />
                  )}
                </div>
                <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {safeTab === 'rented'
                    ? 'No ads currently rented out'
                    : safeTab === 'available'
                      ? 'No available ads right now'
                      : 'You haven’t posted any ads yet'}
                </h2>
                <p className="mx-auto mt-1 max-w-xs text-sm text-[#64748B] dark:text-[#CBD5E1]">
                  {safeTab === 'rented'
                    ? 'When you mark one of your listings as rented with dates, it will appear here.'
                    : safeTab === 'available'
                      ? 'Post a new rental item or mark a rented ad back as available.'
                      : 'Start earning by posting items you own across all categories.'}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  {safeTab === 'rented' ? (
                    <button
                      type="button"
                      onClick={() => onTabChange('all')}
                      className="inline-flex h-10 items-center rounded-full border border-[#E2E8F0] bg-white px-5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
                    >
                      View All Ads
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onOpenPostModal}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/15 transition-colors hover:bg-[#1D4ED8]"
                    >
                      <Plus className="h-4 w-4" strokeWidth={2.5} />
                      {safeTab === 'all' ? 'Post Your First Ad' : 'Post New Ad'}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {displayedAds.map((ad) => {
                  const isMenuOpen = openMenuId === ad.id;
                  const isConfirmingDelete = confirmDeleteAdId === ad.id;
                  const viewsCount = ad.views ?? 0;
                  const leadsCount = ad.leads ?? 0;
                  const hasRentedDates = Boolean(ad.rentalStartDate && ad.rentalEndDate);

                  return (
                    <article
                      key={ad.id}
                      className="relative rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-[#334155] dark:bg-[#1E293B]"
                    >
                      {/* Top Row: Thumbnail + Details */}
                      <div className="flex gap-3.5">
                        <button
                          type="button"
                          onClick={() => onViewAdOwner(ad)}
                          className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] sm:h-28 sm:w-32"
                          aria-label={`Preview ad ${ad.title}`}
                          title="Preview ad"
                        >
                          <ItemMedia listing={ad} compact />
                        </button>

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-base font-extrabold text-[#0F172A] tabular-nums dark:text-[#F8FAFC] sm:text-lg">
                                {formatPKR(ad.dailyRate)}
                                <span className="text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]">
                                  {' '}
                                  / day
                                </span>
                              </p>
                              <span
                                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  ad.isAvailable
                                    ? 'bg-[#ECFDF5] text-[#047857] dark:bg-emerald-950/60 dark:text-emerald-300'
                                    : 'bg-[#FEF2F2] text-[#B91C1C] dark:bg-red-950/50 dark:text-red-300'
                                }`}
                              >
                                {ad.isAvailable ? 'Available' : 'Rented'}
                              </span>
                            </div>

                            <h2 className="mt-0.5 truncate text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] sm:text-base">
                              <button
                                type="button"
                                onClick={() => onViewAdOwner(ad)}
                                className="max-w-full truncate text-left transition-colors hover:text-[#2563EB] dark:hover:text-blue-400"
                              >
                                {ad.title}
                              </button>
                            </h2>

                            <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                              {ad.category}
                            </p>
                          </div>

                          <p className="mt-1.5 text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                            {!ad.isAvailable && hasRentedDates
                              ? `Rented: ${formatShortDate(ad.rentalStartDate)} – ${formatShortDate(ad.rentalEndDate)}`
                              : `Posted on ${formatShortDate(ad.createdAt)}`}
                          </p>
                        </div>
                      </div>

                      {/* Inline Rental Duration & Edit Dates Row (for Rented ads) */}
                      {!ad.isAvailable && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 dark:border-[#334155] dark:bg-[#0F172A]">
                          <div className="min-w-0 text-xs text-slate-700 dark:text-[#CBD5E1]">
                            <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-medium tabular-nums">
                              <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                                <CalendarDays className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                                {hasRentedDates
                                  ? `${formatShortDate(ad.rentalStartDate)} – ${formatShortDate(ad.rentalEndDate)}`
                                  : 'Dates not set yet'}
                              </span>
                              {ad.renterNote && (
                                <span className="text-[#64748B] dark:text-[#CBD5E1]">
                                  · {ad.renterNote}
                                </span>
                              )}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onOpenMarkRented(ad, 'edit')}
                            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-xs font-semibold text-[#2563EB] transition-colors hover:border-[#2563EB]/40 hover:bg-blue-50 dark:border-[#334155] dark:bg-[#1E293B] dark:text-blue-400 dark:hover:bg-blue-950/50 whitespace-nowrap"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit Dates
                          </button>
                        </div>
                      )}

                      {/* Middle Stats Row: Views & Leads */}
                      <div className="mt-3 grid grid-cols-2 gap-2.5">
                        <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 px-3 py-2 dark:border-[#334155] dark:bg-[#0F172A]">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]">
                            <Eye className="h-3.5 w-3.5" />
                            Views
                          </span>
                          <span className="text-sm font-bold text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                            {viewsCount}
                          </span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 px-3 py-2 dark:border-[#334155] dark:bg-[#0F172A]">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]">
                            <Phone className="h-3.5 w-3.5" />
                            Leads
                          </span>
                          <span className="text-sm font-bold text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                            {leadsCount}
                          </span>
                        </div>
                      </div>

                      {/* Bottom Actions Dropdown (unclipped container) */}
                      <div
                        className="relative mt-3"
                        ref={isMenuOpen ? menuContainerRef : null}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (isMenuOpen) {
                              setOpenMenuId(null);
                              setConfirmDeleteAdId(null);
                            } else {
                              setOpenMenuId(ad.id);
                              setConfirmDeleteAdId(null);
                            }
                          }}
                          aria-expanded={isMenuOpen}
                          aria-haspopup="menu"
                          className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-800"
                        >
                          Actions
                          <ChevronDown
                            className={`h-4 w-4 text-[#64748B] transition-transform duration-150 dark:text-slate-400 ${
                              isMenuOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {isMenuOpen && (
                          <div
                            role="menu"
                            className="absolute left-0 right-0 top-[calc(100%+6px)] z-20 rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-xl dark:border-[#334155] dark:bg-[#1E293B]"
                          >
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setOpenMenuId(null);
                                onViewAdOwner(ad);
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
                            >
                              <Eye className="h-4 w-4 text-[#64748B] dark:text-slate-400" />
                              View Ad
                            </button>

                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setOpenMenuId(null);
                                onEditListing(ad);
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
                            >
                              <Pencil className="h-4 w-4 text-[#64748B] dark:text-slate-400" />
                              Edit Ad
                            </button>

                            {ad.isAvailable ? (
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onOpenMarkRented(ad, 'mark');
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
                              >
                                <CalendarDays className="h-4 w-4 text-[#2563EB] dark:text-blue-400" />
                                Mark as Rented
                              </button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onOpenMarkRented(ad, 'edit');
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
                                >
                                  <CalendarDays className="h-4 w-4 text-[#2563EB] dark:text-blue-400" />
                                  Edit Rental Duration
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onMarkAvailable(ad.id);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-emerald-700 transition-colors hover:bg-[#ECFDF5] dark:text-emerald-300 dark:hover:bg-emerald-950/60"
                                >
                                  <RefreshCw className="h-4 w-4" />
                                  Mark as Available
                                </button>
                              </>
                            )}

                            <div className="my-1 border-t border-slate-100 dark:border-[#334155]" />

                            {!isConfirmingDelete ? (
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => setConfirmDeleteAdId(ad.id)}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] dark:text-red-400 dark:hover:bg-red-950/50"
                              >
                                <Trash2 className="h-4 w-4" />
                                Delete Ad
                              </button>
                            ) : (
                              <div className="flex items-center justify-between gap-2 rounded-lg bg-[#FEF2F2] px-3 py-2 dark:bg-red-950/50">
                                <span className="text-xs font-semibold text-[#B91C1C] dark:text-red-300">
                                  Delete this ad?
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      setConfirmDeleteAdId(null);
                                      onDeleteListing(ad.id);
                                    }}
                                    className="rounded-lg bg-[#B91C1C] px-2.5 py-1 text-xs font-semibold text-white hover:opacity-90"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteAdId(null)}
                                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:bg-slate-700"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* SAVED LISTINGS TAB */}
        {safeTab === 'saved' && (
          <div>
            {savedListings.length === 0 ? (
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-6 py-12 text-center dark:border-[#334155] dark:bg-[#1E293B]">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white text-[#2563EB] shadow-sm dark:border-[#334155] dark:bg-[#0F172A] dark:text-blue-400">
                  <Bookmark className="h-6 w-6" strokeWidth={1.9} />
                </div>
                <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  No saved listings yet
                </h2>
                <p className="mx-auto mt-1 max-w-xs text-sm text-[#64748B] dark:text-[#CBD5E1]">
                  Bookmark rentals you like so you can compare daily rates and message owners later.
                </p>
                <button
                  type="button"
                  onClick={onBrowseListings}
                  className="mt-5 inline-flex h-10 items-center rounded-full bg-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/15 transition-colors hover:bg-[#1D4ED8]"
                >
                  Browse Listings
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {savedListings.map((item) => (
                  <article
                    key={item.id}
                    className="flex gap-3.5 rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-[#334155] dark:bg-[#1E293B] sm:p-4"
                  >
                    <button
                      type="button"
                      onClick={() => onViewListingWithCount(item)}
                      className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] sm:h-24 sm:w-28"
                      aria-label={`View details for ${item.title}`}
                      title="View details"
                    >
                      <ItemMedia listing={item} compact />
                    </button>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onViewListingWithCount(item)}
                            className="truncate text-left text-sm font-bold text-[#0F172A] hover:text-[#2563EB] dark:text-[#F8FAFC] dark:hover:text-blue-400 sm:text-base"
                          >
                            {item.title}
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleSave(item.id)}
                            aria-label={`Remove ${item.title} from saved`}
                            title="Remove from saved"
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB] transition-colors hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-400 dark:hover:bg-blue-900/50"
                          >
                            <Bookmark className="h-4 w-4" fill="currentColor" />
                          </button>
                        </div>
                        <p className="text-xs text-[#64748B] dark:text-[#CBD5E1]">
                          {item.area} · {item.isAvailable ? 'Available' : 'Rented'}
                        </p>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                          {formatPKR(item.dailyRate)}
                          <span className="text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]">
                            {' '}
                            / day
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => onViewListingWithCount(item)}
                          className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] dark:text-blue-400 dark:hover:text-blue-300"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
