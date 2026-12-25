import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { ChatsPage } from './components/ChatsPage';
import { EmptyState } from './components/EmptyState';
import { FeedbackModal } from './components/FeedbackModal';
import { FilterToolbar } from './components/FilterToolbar';
import { Header } from './components/Header';
import { HowItWorksModal } from './components/HowItWorksModal';
import { ItemDetailsModal } from './components/ItemDetailsModal';
import { ListingCard } from './components/ListingCard';
import { LoggedOutScreen } from './components/LoggedOutScreen';
import { MarkRentedModal } from './components/MarkRentedModal';
import { MyAdsPage } from './components/MyAdsPage';
import { PersonalGalleryModal } from './components/PersonalGalleryModal';
import { PostItemModal } from './components/PostItemModal';
import { ProfilePage } from './components/ProfilePage';
import { RentitLogo } from './components/RentitLogo';
import { SettingsModal } from './components/SettingsModal';
import { ToastContainer } from './components/ToastContainer';
import { createSeedChats } from './data/seedChats';
import { SEED_LISTINGS } from './data/seedListings';
import {
  AppPage,
  CategoryFilter,
  ChatConversation,
  ChatFilterTab,
  DEFAULT_PROFILE,
  DetectedLocation,
  FeedView,
  FeedbackCategory,
  FeedbackEntry,
  GalleryEntry,
  KnownOwner,
  MyAdsTab,
  PriceRange,
  RelevanceHistory,
  RentalCategory,
  RentalListing,
  RentalRequest,
  SortOption,
  ToastMessage,
  ToastType,
  UserProfile,
  migrateLegacyCategory,
  sanitizeMyAdsTab,
} from './types/rental';
import {
  copyToClipboard,
  formatPKR,
  formatShortDate,
  safeStorageGet,
  safeStorageSet,
} from './utils/formatters';

const LISTINGS_STORAGE_KEY = 'rentit_listings_v1';
const SAVED_STORAGE_KEY = 'rentit_saved_v1';
const PROFILE_STORAGE_KEY = 'rentit_profile_v1';
const REQUESTS_STORAGE_KEY = 'rentit_requests_v1';
const CHATS_STORAGE_KEY = 'rentit_chats_v1';
const NOTIFICATIONS_STORAGE_KEY = 'rentit_notifications_v1';
const FEEDBACK_STORAGE_KEY = 'rentit_feedback_v1';
const LOGGED_OUT_STORAGE_KEY = 'rentit_logged_out_v1';
const DARK_MODE_STORAGE_KEY = 'rentit_dark_mode_v1';
const RELEVANCE_STORAGE_KEY = 'rentit_relevance_v1';
const PERSONAL_GALLERY_STORAGE_KEY = 'rentit_personal_gallery_v1';

const EMPTY_RELEVANCE: RelevanceHistory = {
  searchKeywords: [],
  viewedCategories: [],
  viewedItemIds: [],
};

const AVATAR_TINTS = [
  'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
  'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300',
  'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
];

function getAvatarTint(seedText: string): string {
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) | 0;
  }
  return AVATAR_TINTS[Math.abs(hash) % AVATAR_TINTS.length];
}

function hydrateListings(raw: unknown): RentalListing[] {
  if (!Array.isArray(raw) || raw.length === 0) return SEED_LISTINGS;
  const seedMap = new Map(SEED_LISTINGS.map((s) => [s.id, s]));

  return raw
    .filter(
      (item): item is RentalListing =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as RentalListing).id === 'string' &&
        typeof (item as RentalListing).title === 'string'
    )
    .map((item) => {
      const seed = seedMap.get(item.id);
      return {
        ...item,
        category: migrateLegacyCategory(item.category),
        views:
          typeof item.views === 'number' && Number.isFinite(item.views)
            ? item.views
            : (seed?.views ?? 0),
        leads:
          typeof item.leads === 'number' && Number.isFinite(item.leads)
            ? item.leads
            : (seed?.leads ?? 0),
        rentalStartDate:
          item.rentalStartDate ?? (item.isAvailable ? undefined : seed?.rentalStartDate),
        rentalEndDate:
          item.rentalEndDate ?? (item.isAvailable ? undefined : seed?.rentalEndDate),
        renterNote:
          item.renterNote ?? (item.isAvailable ? undefined : seed?.renterNote),
      };
    });
}

function loadSafeProfile(): UserProfile {
  const raw = safeStorageGet<Partial<UserProfile> | null>(PROFILE_STORAGE_KEY, null);
  if (!raw || typeof raw !== 'object') return DEFAULT_PROFILE;
  return {
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name : DEFAULT_PROFILE.name,
    area: typeof raw.area === 'string' && raw.area.trim() ? raw.area : DEFAULT_PROFILE.area,
    phone: typeof raw.phone === 'string' && raw.phone.trim() ? raw.phone : DEFAULT_PROFILE.phone,
    memberSince:
      typeof raw.memberSince === 'string' && raw.memberSince.trim()
        ? raw.memberSince
        : DEFAULT_PROFILE.memberSince,
  };
}

function loadSafeChats(): ChatConversation[] {
  const raw = safeStorageGet<unknown>(CHATS_STORAGE_KEY, null);
  if (!Array.isArray(raw) || raw.length === 0) return createSeedChats();
  const valid = raw
    .filter(
      (entry): entry is ChatConversation =>
        Boolean(entry) &&
        typeof entry === 'object' &&
        typeof (entry as ChatConversation).id === 'string' &&
        typeof (entry as ChatConversation).itemId === 'string' &&
        Array.isArray((entry as ChatConversation).messages)
    )
    .map((entry) => ({
      ...entry,
      itemCategory: migrateLegacyCategory(entry.itemCategory),
    }));
  return valid.length > 0 ? valid : createSeedChats();
}

function loadSafeRelevance(): RelevanceHistory {
  const raw = safeStorageGet<unknown>(RELEVANCE_STORAGE_KEY, null);
  if (!raw || typeof raw !== 'object') return EMPTY_RELEVANCE;
  const obj = raw as Partial<RelevanceHistory>;
  const searchKeywords = Array.isArray(obj.searchKeywords)
    ? obj.searchKeywords.filter((k): k is string => typeof k === 'string' && k.trim().length > 0).slice(0, 15)
    : [];
  const viewedCategories = Array.isArray(obj.viewedCategories)
    ? (obj.viewedCategories as unknown[])
        .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
        .map((c) => migrateLegacyCategory(c))
        .slice(0, 15)
    : [];
  const viewedItemIds = Array.isArray(obj.viewedItemIds)
    ? obj.viewedItemIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0).slice(0, 20)
    : [];
  return { searchKeywords, viewedCategories, viewedItemIds };
}

function loadSafeGallery(): GalleryEntry[] {
  const raw = safeStorageGet<unknown>(PERSONAL_GALLERY_STORAGE_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (entry): entry is GalleryEntry =>
      Boolean(entry) &&
      typeof entry === 'object' &&
      typeof (entry as GalleryEntry).id === 'string' &&
      typeof (entry as GalleryEntry).ownerName === 'string' &&
      typeof (entry as GalleryEntry).fileName === 'string'
  );
}

export default function App() {
  const [listings, setListings] = useState<RentalListing[]>(() => {
    const stored = safeStorageGet<unknown>(LISTINGS_STORAGE_KEY, null);
    return hydrateListings(stored);
  });

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    const stored = safeStorageGet<string[]>(SAVED_STORAGE_KEY, []);
    return Array.isArray(stored) ? stored : [];
  });

  const [profile, setProfile] = useState<UserProfile>(loadSafeProfile);
  const [conversations, setConversations] = useState<ChatConversation[]>(loadSafeChats);
  const [relevanceHistory, setRelevanceHistory] = useState<RelevanceHistory>(loadSafeRelevance);
  const [personalGallery, setPersonalGallery] = useState<GalleryEntry[]>(loadSafeGallery);
  const [sessionVideoUrls, setSessionVideoUrls] = useState<Record<string, string>>({});

  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(() => {
    const stored = safeStorageGet<unknown>(NOTIFICATIONS_STORAGE_KEY, true);
    return typeof stored === 'boolean' ? stored : true;
  });
  const [feedbackList, setFeedbackList] = useState<FeedbackEntry[]>(() => {
    const stored = safeStorageGet<unknown>(FEEDBACK_STORAGE_KEY, []);
    return Array.isArray(stored) ? (stored as FeedbackEntry[]) : [];
  });
  const [isLoggedOut, setIsLoggedOut] = useState<boolean>(() => {
    const stored = safeStorageGet<unknown>(LOGGED_OUT_STORAGE_KEY, false);
    return typeof stored === 'boolean' ? stored : false;
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const stored = safeStorageGet<unknown>(DARK_MODE_STORAGE_KEY, true);
    const initial = typeof stored === 'boolean' ? stored : true;
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', initial);
    }
    return initial;
  });

  // Page & view state
  const [activePage, setActivePage] = useState<AppPage>('home');
  const [myAdsTab, setMyAdsTab] = useState<MyAdsTab>('all');
  const [chatFilter, setChatFilter] = useState<ChatFilterTab>('all');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chatDraft, setChatDraft] = useState('');
  const [resetVersion, setResetVersion] = useState(0);

  // Filters & feed state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [feedView, setFeedView] = useState<FeedView>('all');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [selectedArea, setSelectedArea] = useState('');
  const [detectedLocation, setDetectedLocation] = useState<DetectedLocation | null>(null);
  const [priceRange, setPriceRange] = useState<PriceRange>({ min: null, max: null });
  const [sortBy, setSortBy] = useState<SortOption>('most-relevant');

  // Modals & UI controls
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<RentalListing | null>(null);
  const [markRentedState, setMarkRentedState] = useState<{
    listingId: string;
    mode: 'mark' | 'edit';
  } | null>(null);
  const [isSafetyModalOpen, setIsSafetyModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const isFirstRenderRef = useRef(true);
  const sessionVideoUrlsRef = useRef<Record<string, string>>({});

  useEffect(() => {
    sessionVideoUrlsRef.current = sessionVideoUrls;
  }, [sessionVideoUrls]);

  // Revoke any active session video blob URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(sessionVideoUrlsRef.current).forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist listings safely (including migrated legacy categories)
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    const result = safeStorageSet(LISTINGS_STORAGE_KEY, listings);
    if (!result.ok && result.error) {
      showToast(result.error, 'error');
    }
  }, [listings, showToast]);

  // Persist saved bookmarks safely
  useEffect(() => {
    const result = safeStorageSet(SAVED_STORAGE_KEY, savedIds);
    if (!result.ok && result.error) {
      showToast(result.error, 'error');
    }
  }, [savedIds, showToast]);

  // Persist profile safely
  useEffect(() => {
    const result = safeStorageSet(PROFILE_STORAGE_KEY, profile);
    if (!result.ok && result.error) {
      showToast(result.error, 'error');
    }
  }, [profile, showToast]);

  // Persist chat conversations safely
  useEffect(() => {
    const result = safeStorageSet(CHATS_STORAGE_KEY, conversations);
    if (!result.ok && result.error) {
      showToast(result.error, 'error');
    }
  }, [conversations, showToast]);

  // Persist relevance history safely
  useEffect(() => {
    safeStorageSet(RELEVANCE_STORAGE_KEY, relevanceHistory);
  }, [relevanceHistory]);

  // Persist Personal Gallery metadata safely (never raw video blobs)
  useEffect(() => {
    safeStorageSet(PERSONAL_GALLERY_STORAGE_KEY, personalGallery);
  }, [personalGallery]);

  // Debounced tracking of meaningful search keywords for "Most Relevant" ranking
  useEffect(() => {
    const cleaned = searchQuery.trim().toLowerCase();
    if (cleaned.length < 2) return;
    const timer = window.setTimeout(() => {
      setRelevanceHistory((prev) => {
        const nextKeywords = [
          cleaned,
          ...prev.searchKeywords.filter((k) => k !== cleaned),
        ].slice(0, 15);
        return { ...prev, searchKeywords: nextKeywords };
      });
    }, 500);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  // Persist notifications preference safely
  useEffect(() => {
    safeStorageSet(NOTIFICATIONS_STORAGE_KEY, notificationsEnabled);
  }, [notificationsEnabled]);

  // Persist feedback list safely
  useEffect(() => {
    safeStorageSet(FEEDBACK_STORAGE_KEY, feedbackList);
  }, [feedbackList]);

  // Persist logged out state safely
  useEffect(() => {
    safeStorageSet(LOGGED_OUT_STORAGE_KEY, isLoggedOut);
  }, [isLoggedOut]);

  // Apply and persist Dark Mode safely
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    safeStorageSet(DARK_MODE_STORAGE_KEY, darkMode);
  }, [darkMode]);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  // Strictly user-owned listings for My Ads (All, Available, Rented)
  const myListings = useMemo(
    () => listings.filter((item) => Boolean(item.isUserCreated)),
    [listings]
  );

  // Live-synced saved listings
  const savedListings = useMemo(
    () => listings.filter((item) => savedSet.has(item.id)),
    [listings, savedSet]
  );

  // Unique known listing owners for linking inside Personal Gallery
  const knownOwners = useMemo<KnownOwner[]>(() => {
    const seen = new Map<string, KnownOwner>();
    listings.forEach((item) => {
      const cleanName = item.ownerName.trim();
      if (!cleanName) return;
      const key = cleanName.toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, {
          id: `owner-${item.id}`,
          name: cleanName,
          area: item.area,
        });
      }
    });
    return Array.from(seen.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [listings]);

  const unreadChatCount = useMemo(
    () => conversations.filter((conv) => conv.unreadCount > 0).length,
    [conversations]
  );

  const navUnreadBadgeCount = notificationsEnabled ? unreadChatCount : 0;
  const savedCount = savedListings.length;

  const hasActiveFilters = useMemo(
    () =>
      Boolean(
        searchQuery.trim() ||
          selectedCategory !== 'All' ||
          feedView !== 'all' ||
          availableOnly ||
          selectedArea.trim() ||
          priceRange.min !== null ||
          priceRange.max !== null
      ),
    [searchQuery, selectedCategory, feedView, availableOnly, selectedArea, priceRange]
  );

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const areaQ = selectedArea.trim().toLowerCase();

    const matched = listings.filter((item) => {
      if (feedView === 'saved' && !savedSet.has(item.id)) return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (availableOnly && !item.isAvailable) return false;
      if (areaQ && !item.area.toLowerCase().includes(areaQ)) return false;
      if (priceRange.min !== null && item.dailyRate < priceRange.min) return false;
      if (priceRange.max !== null && item.dailyRate > priceRange.max) return false;

      if (q) {
        const haystack = [
          item.title,
          item.description,
          item.category,
          item.area,
          item.brandModel,
          item.ownerName,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...matched];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.dailyRate - b.dailyRate);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.dailyRate - a.dailyRate);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => b.createdAt - a.createdAt);
    } else {
      // Most Relevant: Available first, then history relevance score, then newest first
      const { searchKeywords, viewedCategories, viewedItemIds } = relevanceHistory;
      const hasHistory =
        searchKeywords.length > 0 ||
        viewedCategories.length > 0 ||
        viewedItemIds.length > 0;

      const scoreItem = (item: RentalListing): number => {
        if (!hasHistory) return 0;
        let score = 0;

        // Viewed category affinity (more recent = higher weight)
        viewedCategories.forEach((cat, idx) => {
          if (item.category === cat) {
            score += Math.max(8, 36 - idx * 3);
          }
        });

        // Recently viewed item affinity
        const viewedIdx = viewedItemIds.indexOf(item.id);
        if (viewedIdx !== -1) {
          score += Math.max(10, 40 - viewedIdx * 2);
        }

        // Recent search keyword matches
        const titleLower = item.title.toLowerCase();
        const catLower = item.category.toLowerCase();
        const fullHaystack = `${titleLower} ${catLower} ${item.brandModel.toLowerCase()} ${item.description.toLowerCase()} ${item.area.toLowerCase()}`;
        searchKeywords.forEach((kw, idx) => {
          const recencyWeight = Math.max(0.5, 1 - idx * 0.06);
          if (titleLower.includes(kw)) {
            score += 45 * recencyWeight;
          } else if (catLower.includes(kw)) {
            score += 30 * recencyWeight;
          } else if (fullHaystack.includes(kw)) {
            score += 18 * recencyWeight;
          }
        });

        return score;
      };

      sorted.sort((a, b) => {
        // Available items always first
        if (a.isAvailable !== b.isAvailable) {
          return a.isAvailable ? -1 : 1;
        }
        const scoreDiff = scoreItem(b) - scoreItem(a);
        if (scoreDiff !== 0) return scoreDiff;
        return b.createdAt - a.createdAt;
      });
    }
    return sorted;
  }, [
    listings,
    feedView,
    savedSet,
    selectedCategory,
    availableOnly,
    selectedArea,
    priceRange,
    searchQuery,
    sortBy,
    relevanceHistory,
  ]);

  const activeDetailsListing = useMemo(
    () => listings.find((item) => item.id === selectedListingId) ?? null,
    [listings, selectedListingId]
  );

  const activeMarkRentedListing = useMemo(
    () =>
      markRentedState
        ? listings.find((item) => item.id === markRentedState.listingId) ?? null
        : null,
    [listings, markRentedState]
  );

  const handleResetAllFilters = useCallback(() => {
    setActivePage('home');
    setActiveChatId(null);
    setSearchQuery('');
    setSelectedCategory('All');
    setFeedView('all');
    setAvailableOnly(false);
    setSelectedArea('');
    setDetectedLocation(null);
    setPriceRange({ min: null, max: null });
    setSortBy('most-relevant');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSearchChange = useCallback((val: string) => {
    setSearchQuery(val);
    setActivePage((prev) => {
      if (prev !== 'home') {
        setActiveChatId(null);
        return 'home';
      }
      return prev;
    });
  }, []);

  const handleCategoryChange = useCallback(
    (cat: CategoryFilter) => {
      setActivePage('home');
      setActiveChatId(null);
      setSelectedCategory(cat);
      if (feedView === 'saved') {
        setFeedView('all');
      }
      if (cat !== 'All') {
        setRelevanceHistory((prev) => ({
          ...prev,
          viewedCategories: [
            cat as RentalCategory,
            ...prev.viewedCategories.filter((c) => c !== cat),
          ].slice(0, 15),
        }));
      }
    },
    [feedView]
  );

  const handleAreaFilterChange = useCallback(
    (area: string, detected?: DetectedLocation | null) => {
      setSelectedArea(area);
      if (detected !== undefined) {
        setDetectedLocation(detected);
      } else if (!area.trim()) {
        setDetectedLocation(null);
      }
    },
    []
  );

  const handleOpenChats = useCallback(() => {
    setActivePage('chats');
    setActiveChatId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenMyAds = useCallback(() => {
    setMyAdsTab((prev) => sanitizeMyAdsTab(prev));
    setActivePage('my-ads');
    setActiveChatId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenSavedInMyAds = useCallback(() => {
    setMyAdsTab('saved');
    setActivePage('my-ads');
    setActiveChatId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenProfile = useCallback(() => {
    setActivePage('profile');
    setActiveChatId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenPersonalGalleryFromSettings = useCallback(() => {
    setIsSettingsModalOpen(false);
    setIsGalleryModalOpen(true);
  }, []);

  const handleSaveProfile = useCallback(
    (next: Pick<UserProfile, 'name' | 'area' | 'phone'>) => {
      setProfile((prev) => ({
        ...prev,
        name: next.name,
        area: next.area,
        phone: next.phone,
      }));
      showToast('Profile saved!', 'success');
    },
    [showToast]
  );

  // Opens Item Details, increments views (+1), and logs relevance history
  const handleViewListingWithCount = useCallback((listing: RentalListing) => {
    setListings((prev) =>
      prev.map((item) =>
        item.id === listing.id ? { ...item, views: (item.views ?? 0) + 1 } : item
      )
    );
    setRelevanceHistory((prev) => ({
      ...prev,
      viewedCategories: [
        listing.category,
        ...prev.viewedCategories.filter((c) => c !== listing.category),
      ].slice(0, 15),
      viewedItemIds: [
        listing.id,
        ...prev.viewedItemIds.filter((id) => id !== listing.id),
      ].slice(0, 20),
    }));
    setSelectedListingId(listing.id);
  }, []);

  // Opens Item Details WITHOUT incrementing views — for owner preview inside My Ads
  const handleViewAdOwner = useCallback((listing: RentalListing) => {
    setSelectedListingId(listing.id);
  }, []);

  const handleToggleSave = useCallback(
    (id: string) => {
      setSavedIds((prev) => {
        const exists = prev.includes(id);
        if (exists) {
          showToast('Removed from saved', 'info');
          return prev.filter((item) => item !== id);
        }
        showToast('Saved to bookmarks', 'success');
        return [id, ...prev];
      });
    },
    [showToast]
  );

  const handleShare = useCallback(
    async (listing: RentalListing) => {
      const shareText = `Check out "${listing.title}" on Rentit — ${formatPKR(listing.dailyRate)}/day (Deposit: ${formatPKR(listing.deposit)}) in ${listing.area}. ${window.location.href}`;
      const ok = await copyToClipboard(shareText);
      if (ok) {
        showToast('Link copied!', 'success');
      } else {
        showToast('Could not copy automatically. Please copy the URL from your browser.', 'error');
      }
    },
    [showToast]
  );

  // Auto-connect Item Details -> Chats (increments leads +1 on new chat start, no duplicate)
  const handleChatOnRentit = useCallback(
    (payload: Omit<RentalRequest, 'id' | 'createdAt' | 'status'>) => {
      const existing = conversations.find(
        (conv) => conv.itemId === payload.itemId && conv.role === 'renting'
      );

      if (existing) {
        setConversations((prev) =>
          prev.map((conv) =>
            conv.id === existing.id ? { ...conv, unreadCount: 0 } : conv
          )
        );
        setActiveChatId(existing.id);
      } else {
        const now = Date.now();
        const newId = `chat-rent-${now}-${Math.random().toString(36).slice(2, 6)}`;
        const starterText = `Hi ${payload.ownerName}! I'd like to rent "${payload.itemTitle}" from ${formatShortDate(payload.startDate)} to ${formatShortDate(payload.endDate)} (Est. ${formatPKR(payload.rentTotal)}). Is it available?`;
        const newConversation: ChatConversation = {
          id: newId,
          itemId: payload.itemId,
          role: 'renting',
          otherName: payload.ownerName,
          otherPhone: payload.ownerPhone,
          itemTitle: payload.itemTitle,
          itemCategory: payload.itemCategory,
          thumbnailUrl: payload.thumbnailUrl,
          artworkKey: payload.artworkKey,
          dailyRate: payload.dailyRate,
          deposit: payload.deposit,
          startDate: payload.startDate,
          endDate: payload.endDate,
          days: payload.days,
          rentTotal: payload.rentTotal,
          unreadCount: 0,
          decision: 'none',
          updatedAt: now,
          messages: [
            {
              id: `msg-${now}`,
              sender: 'me',
              text: starterText,
              timestamp: now,
            },
          ],
        };
        setConversations((prev) => [newConversation, ...prev]);
        setListings((prev) =>
          prev.map((item) =>
            item.id === payload.itemId ? { ...item, leads: (item.leads ?? 0) + 1 } : item
          )
        );
        setActiveChatId(newId);
      }

      setChatFilter('all');
      setSelectedListingId(null);
      setActivePage('chats');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [conversations]
  );

  const handleSelectChat = useCallback((chatId: string) => {
    setActiveChatId(chatId);
    setChatDraft('');
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === chatId && conv.unreadCount > 0
          ? { ...conv, unreadCount: 0 }
          : conv
      )
    );
  }, []);

  const handleSendMessage = useCallback((chatId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const now = Date.now();
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== chatId) return conv;
        return {
          ...conv,
          updatedAt: now,
          unreadCount: 0,
          messages: [
            ...conv.messages,
            {
              id: `msg-${now}-${Math.random().toString(36).slice(2, 6)}`,
              sender: 'me',
              text: trimmed,
              timestamp: now,
            },
          ],
        };
      })
    );
  }, []);

  const handleOpenPostModal = useCallback(() => {
    setEditingListing(null);
    setIsPostModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((listing: RentalListing) => {
    setEditingListing(listing);
    setIsPostModalOpen(true);
  }, []);

  const handleClosePostModal = useCallback(() => {
    setIsPostModalOpen(false);
    setEditingListing(null);
  }, []);

  const handleSaveListing = useCallback(
    (
      data: Omit<
        RentalListing,
        'id' | 'createdAt' | 'isAvailable' | 'ownerMemberSince' | 'ownerRating' | 'avatarTint'
      >,
      editingId?: string
    ) => {
      if (editingId) {
        setListings((prev) =>
          prev.map((item) =>
            item.id === editingId
              ? {
                  ...item,
                  ...data,
                  photoCount: data.imageUrl ? 1 : undefined,
                  gallery: undefined,
                }
              : item
          )
        );
        setIsPostModalOpen(false);
        setEditingListing(null);
        showToast('Changes saved!', 'success');
        return;
      }

      const monthYear = new Date().toLocaleDateString('en-PK', {
        month: 'long',
        year: 'numeric',
      });

      const newListing: RentalListing = {
        ...data,
        id: `rentit-user-${Date.now()}`,
        createdAt: Date.now(),
        isAvailable: true,
        ownerMemberSince: monthYear,
        ownerRating: 5.0,
        avatarTint: getAvatarTint(data.ownerName),
        isUserCreated: true,
        views: 0,
        leads: 0,
      };

      setListings((prev) => [newListing, ...prev]);
      setIsPostModalOpen(false);
      setEditingListing(null);
      if (activePage === 'home') {
        setFeedView('all');
        setSelectedCategory('All');
        setSearchQuery('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      showToast('Listing published!', 'success');
    },
    [activePage, showToast]
  );

  const handleOpenMarkRented = useCallback(
    (listing: RentalListing, mode: 'mark' | 'edit') => {
      setMarkRentedState({ listingId: listing.id, mode });
    },
    []
  );

  const handleConfirmRented = useCallback(
    (listingId: string, startDate: string, endDate: string, renterNote: string) => {
      const wasEditing = markRentedState?.mode === 'edit';
      setListings((prev) =>
        prev.map((item) =>
          item.id === listingId
            ? {
                ...item,
                isAvailable: false,
                rentalStartDate: startDate,
                rentalEndDate: endDate,
                renterNote: renterNote || undefined,
              }
            : item
        )
      );
      setMarkRentedState(null);

      if (wasEditing) {
        showToast('Rental duration updated', 'success');
      } else if (activePage === 'my-ads' && myAdsTab === 'available') {
        showToast('Marked as Rented — moved to the Rented tab', 'info');
      } else {
        showToast('Marked as Rented', 'info');
      }
    },
    [markRentedState, activePage, myAdsTab, showToast]
  );

  const handleMarkAvailable = useCallback(
    (listingId: string) => {
      setListings((prev) =>
        prev.map((item) =>
          item.id === listingId
            ? {
                ...item,
                isAvailable: true,
                rentalStartDate: undefined,
                rentalEndDate: undefined,
                renterNote: undefined,
              }
            : item
        )
      );

      if (activePage === 'my-ads' && myAdsTab === 'rented') {
        showToast('Marked as Available — moved to the Available tab', 'info');
      } else {
        showToast('Marked as Available', 'info');
      }
    },
    [activePage, myAdsTab, showToast]
  );

  const handleToggleAvailabilityFromCard = useCallback(
    (id: string) => {
      const target = listings.find((item) => item.id === id);
      if (!target) return;
      if (target.isAvailable) {
        handleOpenMarkRented(target, 'mark');
      } else {
        handleMarkAvailable(id);
      }
    },
    [listings, handleOpenMarkRented, handleMarkAvailable]
  );

  const handleDeleteListing = useCallback(
    (id: string) => {
      setListings((prev) => prev.filter((item) => item.id !== id));
      setSavedIds((prev) => prev.filter((savedId) => savedId !== id));
      if (selectedListingId === id) {
        setSelectedListingId(null);
      }
      if (markRentedState?.listingId === id) {
        setMarkRentedState(null);
      }
      showToast('Listing deleted', 'info');
    },
    [selectedListingId, markRentedState, showToast]
  );

  // Personal Gallery handlers with strict URL.revokeObjectURL() cleanup
  const handleAddGalleryEntry = useCallback(
    (entry: GalleryEntry, previewBlobUrl: string) => {
      setPersonalGallery((prev) => [entry, ...prev]);
      setSessionVideoUrls((prev) => ({ ...prev, [entry.id]: previewBlobUrl }));
      showToast('Saved to Personal Gallery!', 'success');
    },
    [showToast]
  );

  const handleRelinkGalleryVideo = useCallback(
    (entryId: string, newBlobUrl: string, fileName: string) => {
      setSessionVideoUrls((prev) => {
        if (prev[entryId]) {
          URL.revokeObjectURL(prev[entryId]);
        }
        return { ...prev, [entryId]: newBlobUrl };
      });
      setPersonalGallery((prev) =>
        prev.map((entry) =>
          entry.id === entryId ? { ...entry, fileName } : entry
        )
      );
      showToast('Video re-linked for this session', 'success');
    },
    [showToast]
  );

  const handleDeleteGalleryEntry = useCallback(
    (entryId: string) => {
      setSessionVideoUrls((prev) => {
        if (!prev[entryId]) return prev;
        URL.revokeObjectURL(prev[entryId]);
        const next = { ...prev };
        delete next[entryId];
        return next;
      });
      setPersonalGallery((prev) => prev.filter((entry) => entry.id !== entryId));
      showToast('Handover video removed', 'info');
    },
    [showToast]
  );

  const handleResetAllOverlays = useCallback(() => {
    document.body.style.overflow = '';
    setActivePage('home');
    setActiveChatId(null);
    setChatDraft('');
    setSelectedListingId(null);
    setIsPostModalOpen(false);
    setEditingListing(null);
    setMarkRentedState(null);
    setIsSafetyModalOpen(false);
    setIsSettingsModalOpen(false);
    setIsFeedbackModalOpen(false);
    setIsGalleryModalOpen(false);
    setResetVersion((v) => v + 1);
  }, []);

  const handleToggleNotifications = useCallback(
    (enabled: boolean) => {
      setNotificationsEnabled(enabled);
      showToast(
        enabled ? 'Notifications turned on' : 'Notifications muted',
        'info'
      );
    },
    [showToast]
  );

  const handleToggleDarkMode = useCallback((enabled: boolean) => {
    setDarkMode(enabled);
  }, []);

  const handleSubmitFeedback = useCallback(
    (category: FeedbackCategory, message: string) => {
      const entry: FeedbackEntry = {
        id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category,
        message,
        createdAt: Date.now(),
      };
      setFeedbackList((prev) => [entry, ...prev]);
      setIsFeedbackModalOpen(false);
      showToast('Thanks! Your feedback has been saved.', 'success');
    },
    [showToast]
  );

  const handleLogout = useCallback(() => {
    handleResetAllOverlays();
    setIsLoggedOut(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
    showToast('Logged out', 'info');
  }, [handleResetAllOverlays, showToast]);

  const handleDeleteAccount = useCallback(() => {
    // Revoke all session video blob URLs
    Object.values(sessionVideoUrlsRef.current).forEach((url) => {
      URL.revokeObjectURL(url);
    });
    sessionVideoUrlsRef.current = {};

    try {
      window.localStorage.removeItem(LISTINGS_STORAGE_KEY);
      window.localStorage.removeItem(SAVED_STORAGE_KEY);
      window.localStorage.removeItem(PROFILE_STORAGE_KEY);
      window.localStorage.removeItem(REQUESTS_STORAGE_KEY);
      window.localStorage.removeItem(CHATS_STORAGE_KEY);
      window.localStorage.removeItem(NOTIFICATIONS_STORAGE_KEY);
      window.localStorage.removeItem(FEEDBACK_STORAGE_KEY);
      window.localStorage.removeItem(DARK_MODE_STORAGE_KEY);
      window.localStorage.removeItem(RELEVANCE_STORAGE_KEY);
      window.localStorage.removeItem(PERSONAL_GALLERY_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    handleResetAllOverlays();
    setListings(SEED_LISTINGS.map((item) => ({ ...item })));
    setSavedIds([]);
    setProfile(DEFAULT_PROFILE);
    setConversations(createSeedChats());
    setRelevanceHistory(EMPTY_RELEVANCE);
    setPersonalGallery([]);
    setSessionVideoUrls({});
    setNotificationsEnabled(true);
    setDarkMode(true);
    setFeedbackList([]);
    setMyAdsTab('all');
    setChatFilter('all');
    setSearchQuery('');
    setSelectedCategory('All');
    setFeedView('all');
    setAvailableOnly(false);
    setSelectedArea('');
    setDetectedLocation(null);
    setPriceRange({ min: null, max: null });
    setSortBy('most-relevant');
    setIsLoggedOut(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
    showToast('Account deleted', 'success');
  }, [handleResetAllOverlays, showToast]);

  const handleSignIn = useCallback(
    (name: string, phone: string) => {
      setProfile((prev) => ({
        ...prev,
        name,
        phone,
      }));
      handleResetAllOverlays();
      setIsLoggedOut(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`Welcome back, ${name}!`, 'success');
    },
    [handleResetAllOverlays, showToast]
  );

  const handleContinueAsGuest = useCallback(() => {
    handleResetAllOverlays();
    setIsLoggedOut(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [handleResetAllOverlays]);

  const isMobileChatOpen = activePage === 'chats' && activeChatId !== null;

  return (
    <>
      {isLoggedOut ? (
        <LoggedOutScreen
          onSignIn={handleSignIn}
          onContinueAsGuest={handleContinueAsGuest}
        />
      ) : (
        <div className="min-h-screen bg-white text-[#0F172A] transition-colors dark:bg-[#0F172A] dark:text-[#F8FAFC]">
          <Header
            ref={searchInputRef}
            activePage={activePage}
            searchQuery={searchQuery}
            unreadChatCount={navUnreadBadgeCount}
            onSearchChange={handleSearchChange}
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
            onResetHome={handleResetAllFilters}
            onOpenChats={handleOpenChats}
            onOpenMyAds={handleOpenMyAds}
            onOpenPostModal={handleOpenPostModal}
            onOpenProfile={handleOpenProfile}
          />

          {activePage === 'chats' ? (
            <main>
              <ChatsPage
                conversations={conversations}
                allListings={listings}
                activeFilter={chatFilter}
                activeChatId={activeChatId}
                draft={chatDraft}
                onFilterChange={setChatFilter}
                onSelectChat={handleSelectChat}
                onCloseMobileChat={() => setActiveChatId(null)}
                onDraftChange={setChatDraft}
                onSendMessage={handleSendMessage}
                onBrowseListings={handleResetAllFilters}
              />
            </main>
          ) : activePage === 'my-ads' ? (
            <main>
              <MyAdsPage
                activeTab={myAdsTab}
                onTabChange={(tab) => setMyAdsTab(sanitizeMyAdsTab(tab))}
                myListings={myListings}
                savedListings={savedListings}
                resetVersion={resetVersion}
                onOpenPostModal={handleOpenPostModal}
                onBrowseListings={handleResetAllFilters}
                onViewAdOwner={handleViewAdOwner}
                onViewListingWithCount={handleViewListingWithCount}
                onEditListing={handleOpenEditModal}
                onOpenMarkRented={handleOpenMarkRented}
                onMarkAvailable={handleMarkAvailable}
                onDeleteListing={handleDeleteListing}
                onToggleSave={handleToggleSave}
              />
            </main>
          ) : activePage === 'profile' ? (
            <main>
              <ProfilePage
                profile={profile}
                savedCount={savedCount}
                galleryCount={personalGallery.length}
                onSaveProfile={handleSaveProfile}
                onOpenSavedInMyAds={handleOpenSavedInMyAds}
                onOpenPersonalGallery={() => setIsGalleryModalOpen(true)}
                onOpenSafetyModal={() => setIsSafetyModalOpen(true)}
                onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
                onOpenFeedbackModal={() => setIsFeedbackModalOpen(true)}
                onLogout={handleLogout}
              />
            </main>
          ) : (
            <main className="pb-24 md:pb-10">
              <FilterToolbar
                savedCount={savedCount}
                feedView={feedView}
                onFeedViewChange={setFeedView}
                availableOnly={availableOnly}
                onAvailableOnlyChange={setAvailableOnly}
                selectedArea={selectedArea}
                detectedLocation={detectedLocation}
                onAreaChange={handleAreaFilterChange}
                priceRange={priceRange}
                onPriceRangeChange={setPriceRange}
                sortBy={sortBy}
                onSortChange={setSortBy}
                onLocationToast={showToast}
              />

              {/* Instagram-style vertical feed */}
              <div className="mx-auto w-full max-w-xl px-4 sm:px-0">
                {filteredListings.length === 0 ? (
                  <EmptyState
                    feedView={feedView}
                    hasActiveFilters={hasActiveFilters}
                    onResetFilters={handleResetAllFilters}
                  />
                ) : (
                  <div className="flex flex-col gap-5">
                    {filteredListings.map((listing) => (
                      <ListingCard
                        key={listing.id}
                        listing={listing}
                        isSaved={savedSet.has(listing.id)}
                        onOpenDetails={handleViewListingWithCount}
                        onToggleSave={handleToggleSave}
                        onShare={handleShare}
                        onToggleAvailability={handleToggleAvailabilityFromCard}
                        onEdit={handleOpenEditModal}
                        onDelete={handleDeleteListing}
                      />
                    ))}
                  </div>
                )}

                {/* Subtle footer */}
                <footer className="mt-12 border-t border-slate-100 py-8 text-center dark:border-[#334155]">
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={handleResetAllFilters}
                      aria-label="Rentit home"
                      title="Rentit Home"
                      className="rounded-xl transition-opacity hover:opacity-90"
                    >
                      <RentitLogo size="md" />
                    </button>
                  </div>
                  <p className="mt-2.5 text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]">
                    Rent what you don&apos;t need, earn from what you own
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">Rentit © 2026</p>

                  <div className="mt-4 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setIsSafetyModalOpen(true)}
                      className="text-xs font-semibold text-[#2563EB] underline-offset-2 transition-colors hover:text-[#1D4ED8] hover:underline dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      How Rentit Works &amp; Safety
                    </button>
                  </div>
                </footer>
              </div>
            </main>
          )}

          <BottomNav
            activePage={activePage}
            unreadChatCount={navUnreadBadgeCount}
            isHidden={isMobileChatOpen}
            onGoHome={handleResetAllFilters}
            onOpenChats={handleOpenChats}
            onOpenPost={handleOpenPostModal}
            onOpenMyAds={handleOpenMyAds}
            onOpenProfile={handleOpenProfile}
          />

          <ItemDetailsModal
            listing={activeDetailsListing}
            isSaved={activeDetailsListing ? savedSet.has(activeDetailsListing.id) : false}
            onClose={() => setSelectedListingId(null)}
            onToggleSave={handleToggleSave}
            onShare={handleShare}
            onChatOnRentit={handleChatOnRentit}
          />

          <PostItemModal
            isOpen={isPostModalOpen}
            editingListing={editingListing}
            profile={profile}
            onClose={handleClosePostModal}
            onSaveListing={handleSaveListing}
            onErrorToast={(msg) => showToast(msg, 'error')}
          />

          <MarkRentedModal
            listing={activeMarkRentedListing}
            mode={markRentedState?.mode ?? 'mark'}
            onClose={() => setMarkRentedState(null)}
            onConfirm={handleConfirmRented}
          />

          <HowItWorksModal
            isOpen={isSafetyModalOpen}
            onClose={() => setIsSafetyModalOpen(false)}
          />

          <SettingsModal
            isOpen={isSettingsModalOpen}
            notificationsEnabled={notificationsEnabled}
            darkMode={darkMode}
            galleryCount={personalGallery.length}
            onToggleNotifications={handleToggleNotifications}
            onToggleDarkMode={handleToggleDarkMode}
            onOpenPersonalGallery={handleOpenPersonalGalleryFromSettings}
            onDeleteAccount={handleDeleteAccount}
            onClose={() => setIsSettingsModalOpen(false)}
          />

          <PersonalGalleryModal
            isOpen={isGalleryModalOpen}
            entries={personalGallery}
            sessionVideoUrls={sessionVideoUrls}
            knownOwners={knownOwners}
            onClose={() => setIsGalleryModalOpen(false)}
            onAddEntry={handleAddGalleryEntry}
            onRelinkVideo={handleRelinkGalleryVideo}
            onDeleteEntry={handleDeleteGalleryEntry}
            onErrorToast={(msg) => showToast(msg, 'error')}
          />

          <FeedbackModal
            isOpen={isFeedbackModalOpen}
            onClose={() => setIsFeedbackModalOpen(false)}
            onSubmit={handleSubmitFeedback}
          />
        </div>
      )}

      {/* Global Toast Container visible above both main app and Logged Out screen */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
