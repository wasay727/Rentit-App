export type RentalCategory =
  | 'Mobiles'
  | 'Vehicles'
  | 'Property to Rent'
  | 'Electronics & Home Appliances'
  | 'Bikes'
  | 'Furniture & Home Decor'
  | 'Fashion & Beauty'
  | 'Books, Sports & Hobbies'
  | 'Kids';

export type CategoryFilter = 'All' | RentalCategory;

export type ItemCondition = 'Like New' | 'Good' | 'Fair';

export type SortOption = 'most-relevant' | 'newest' | 'price-asc' | 'price-desc';

export type FeedView = 'all' | 'saved';

export interface PriceRange {
  min: number | null;
  max: number | null;
}

export interface DetectedLocation {
  label: string;
  lat: number;
  lng: number;
}

export interface RelevanceHistory {
  searchKeywords: string[];
  viewedCategories: RentalCategory[];
  viewedItemIds: string[];
}

export interface GalleryEntry {
  id: string;
  ownerName: string;
  ownerId: string;
  itemTitle: string;
  notes: string;
  fileName: string;
  createdAt: number;
}

export interface KnownOwner {
  id: string;
  name: string;
  area?: string;
}

export type ArtworkKey = 'jbl-speaker' | 'ipad-pro';

export type GallerySlide =
  | {
      type: 'image';
      src: string;
      caption: string;
    }
  | {
      type: 'artwork';
      artworkKey: ArtworkKey;
      caption: string;
    }
  | {
      type: 'kit-summary';
      caption: string;
    }
  | {
      type: 'spec-sheet';
      caption: string;
    };

export interface RentalListing {
  id: string;
  title: string;
  category: RentalCategory;
  dailyRate: number;
  deposit: number;
  area: string;
  condition: ItemCondition;
  isAvailable: boolean;
  description: string;
  brandModel: string;
  whatsIncluded: string[];
  ownerName: string;
  ownerPhone: string;
  ownerMemberSince: string;
  ownerRating: number;
  avatarTint: string;
  createdAt: number;
  imageUrl?: string;
  artworkKey?: ArtworkKey;
  gallery?: GallerySlide[];
  photoCount?: number;
  videoUrl?: string;
  videoPreviewLabel?: string;
  hasVideoDemo?: boolean;
  isUserCreated?: boolean;
  minRentalDays?: number;
  pickupRequirement?: string;
  pickupNote?: string;
  views?: number;
  leads?: number;
  rentalStartDate?: string;
  rentalEndDate?: string;
  renterNote?: string;
}

export type ToastType = 'success' | 'info' | 'error';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

export type FeedbackCategory = 'General' | 'Bug Report' | 'Feature Idea';

export const FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  'General',
  'Bug Report',
  'Feature Idea',
];

export interface FeedbackEntry {
  id: string;
  category: FeedbackCategory;
  message: string;
  createdAt: number;
}

export type AppPage = 'home' | 'chats' | 'my-ads' | 'profile';

export type MyAdsTab = 'all' | 'available' | 'rented' | 'saved';

export const VALID_MY_ADS_TABS: readonly MyAdsTab[] = [
  'all',
  'available',
  'rented',
  'saved',
];

export function sanitizeMyAdsTab(tab: unknown): MyAdsTab {
  if (typeof tab === 'string' && (VALID_MY_ADS_TABS as readonly string[]).includes(tab)) {
    return tab as MyAdsTab;
  }
  return 'all';
}

export type ChatRole = 'renting' | 'lending';

export type ChatFilterTab = 'all' | 'renting' | 'lending';

export type ChatDecision = 'none' | 'accepted' | 'declined';

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  timestamp: number;
}

export interface ChatConversation {
  id: string;
  itemId: string;
  role: ChatRole;
  otherName: string;
  otherPhone: string;
  itemTitle: string;
  itemCategory: RentalCategory;
  thumbnailUrl?: string;
  artworkKey?: ArtworkKey;
  dailyRate: number;
  deposit: number;
  startDate: string;
  endDate: string;
  days: number;
  rentTotal: number;
  unreadCount: number;
  decision: ChatDecision;
  messages: ChatMessage[];
  updatedAt: number;
}

export type RequestStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface UserProfile {
  name: string;
  area: string;
  phone: string;
  memberSince: string;
}

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Your Name',
  area: 'Lahore',
  phone: 'Not added yet',
  memberSince: 'Member since 2026',
};

export interface RentalRequest {
  id: string;
  itemId: string;
  itemTitle: string;
  itemCategory: RentalCategory;
  thumbnailUrl?: string;
  artworkKey?: ArtworkKey;
  ownerName: string;
  ownerPhone: string;
  dailyRate: number;
  startDate: string;
  endDate: string;
  days: number;
  rentTotal: number;
  deposit: number;
  createdAt: number;
  status: RequestStatus;
}

export const ITEM_CATEGORIES: RentalCategory[] = [
  'Mobiles',
  'Vehicles',
  'Property to Rent',
  'Electronics & Home Appliances',
  'Bikes',
  'Furniture & Home Decor',
  'Fashion & Beauty',
  'Books, Sports & Hobbies',
  'Kids',
];

export const CATEGORIES: CategoryFilter[] = ['All', ...ITEM_CATEGORIES];

export const CONDITIONS: ItemCondition[] = ['Like New', 'Good', 'Fair'];

const ITEM_CATEGORY_SET = new Set<string>(ITEM_CATEGORIES);

const LEGACY_CATEGORY_MAP: Record<string, RentalCategory> = {
  mobile: 'Mobiles',
  mobiles: 'Mobiles',
  phone: 'Mobiles',
  phones: 'Mobiles',
  smartphone: 'Mobiles',
  smartphones: 'Mobiles',
  tablet: 'Mobiles',
  tablets: 'Mobiles',
  vehicle: 'Vehicles',
  vehicles: 'Vehicles',
  car: 'Vehicles',
  cars: 'Vehicles',
  property: 'Property to Rent',
  'property to rent': 'Property to Rent',
  'real estate': 'Property to Rent',
  apartment: 'Property to Rent',
  house: 'Property to Rent',
  room: 'Property to Rent',
  electronics: 'Electronics & Home Appliances',
  'electronics & home appliances': 'Electronics & Home Appliances',
  appliances: 'Electronics & Home Appliances',
  'home appliances': 'Electronics & Home Appliances',
  camera: 'Electronics & Home Appliances',
  cameras: 'Electronics & Home Appliances',
  tools: 'Electronics & Home Appliances',
  tool: 'Electronics & Home Appliances',
  events: 'Electronics & Home Appliances',
  'event gear': 'Electronics & Home Appliances',
  gaming: 'Electronics & Home Appliances',
  games: 'Electronics & Home Appliances',
  audio: 'Electronics & Home Appliances',
  bike: 'Bikes',
  bikes: 'Bikes',
  motorcycle: 'Bikes',
  bicycle: 'Bikes',
  furniture: 'Furniture & Home Decor',
  'home decor': 'Furniture & Home Decor',
  'furniture & home decor': 'Furniture & Home Decor',
  decor: 'Furniture & Home Decor',
  fashion: 'Fashion & Beauty',
  beauty: 'Fashion & Beauty',
  'fashion & beauty': 'Fashion & Beauty',
  clothing: 'Fashion & Beauty',
  books: 'Books, Sports & Hobbies',
  sports: 'Books, Sports & Hobbies',
  hobbies: 'Books, Sports & Hobbies',
  'books, sports & hobbies': 'Books, Sports & Hobbies',
  'camping & travel': 'Books, Sports & Hobbies',
  camping: 'Books, Sports & Hobbies',
  travel: 'Books, Sports & Hobbies',
  kids: 'Kids',
  baby: 'Kids',
  toys: 'Kids',
};

export function migrateLegacyCategory(rawCategory: unknown): RentalCategory {
  if (typeof rawCategory !== 'string') {
    return 'Electronics & Home Appliances';
  }
  const trimmed = rawCategory.trim();
  if (ITEM_CATEGORY_SET.has(trimmed)) {
    return trimmed as RentalCategory;
  }
  const mapped = LEGACY_CATEGORY_MAP[trimmed.toLowerCase()];
  if (mapped) {
    return mapped;
  }
  return 'Electronics & Home Appliances';
}
