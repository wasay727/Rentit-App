import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronDown,
  ExternalLink,
  Loader2,
  MapPin,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  DetectedLocation,
  FeedView,
  PriceRange,
  SortOption,
} from '../types/rental';

interface FilterToolbarProps {
  savedCount: number;
  feedView: FeedView;
  onFeedViewChange: (view: FeedView) => void;
  availableOnly: boolean;
  onAvailableOnlyChange: (val: boolean) => void;
  selectedArea: string;
  detectedLocation: DetectedLocation | null;
  onAreaChange: (area: string, detected?: DetectedLocation | null) => void;
  priceRange: PriceRange;
  onPriceRangeChange: (range: PriceRange) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onLocationToast: (msg: string, type: 'success' | 'info' | 'error') => void;
}

function formatPriceButtonLabel(range: PriceRange): string {
  const { min, max } = range;
  if (min !== null && max !== null) {
    return `Rs. ${min.toLocaleString('en-PK')} – ${max.toLocaleString('en-PK')}`;
  }
  if (min !== null) {
    return `Rs. ${min.toLocaleString('en-PK')}+`;
  }
  if (max !== null) {
    return `Up to Rs. ${max.toLocaleString('en-PK')}`;
  }
  return 'Any Price';
}

function buildLocationLabel(data: Record<string, unknown>, lat: number, lng: number): string {
  const fallback = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  const addr = data.address;
  if (!addr || typeof addr !== 'object') {
    return typeof data.name === 'string' && data.name.trim() ? data.name.trim() : fallback;
  }
  const a = addr as Record<string, unknown>;
  const local = [a.suburb, a.neighbourhood, a.quarter, a.city_district].find(
    (v): v is string => typeof v === 'string' && v.trim().length > 0
  );
  const city = [a.city, a.town, a.village, a.municipality, a.county, a.state_district].find(
    (v): v is string => typeof v === 'string' && v.trim().length > 0
  );
  if (local && city && local.toLowerCase() !== city.toLowerCase()) {
    return `${local.trim()}, ${city.trim()}`;
  }
  if (city) return city.trim();
  if (local) return local.trim();
  return fallback;
}

export function FilterToolbar({
  savedCount,
  feedView,
  onFeedViewChange,
  availableOnly,
  onAvailableOnlyChange,
  selectedArea,
  detectedLocation,
  onAreaChange,
  priceRange,
  onPriceRangeChange,
  sortBy,
  onSortChange,
  onLocationToast,
}: FilterToolbarProps) {
  const [openPopover, setOpenPopover] = useState<'area' | 'price' | null>(null);

  // Price draft state
  const [minDraft, setMinDraft] = useState('');
  const [maxDraft, setMaxDraft] = useState('');
  const [priceError, setPriceError] = useState<string | null>(null);

  // Area draft & geolocation state
  const [areaDraft, setAreaDraft] = useState('');
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const areaPopoverRef = useRef<HTMLDivElement>(null);
  const pricePopoverRef = useRef<HTMLDivElement>(null);

  // Sync draft values when opening popovers
  useEffect(() => {
    if (openPopover === 'price') {
      setMinDraft(priceRange.min !== null ? String(priceRange.min) : '');
      setMaxDraft(priceRange.max !== null ? String(priceRange.max) : '');
      setPriceError(null);
    } else if (openPopover === 'area') {
      setAreaDraft(selectedArea);
      setLocationError(null);
    }
  }, [openPopover, priceRange, selectedArea]);

  // Close popovers on outside click (desktop) or Escape key
  useEffect(() => {
    if (!openPopover) return;

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        openPopover === 'area' &&
        areaPopoverRef.current &&
        !areaPopoverRef.current.contains(target)
      ) {
        setOpenPopover(null);
      }
      if (
        openPopover === 'price' &&
        pricePopoverRef.current &&
        !pricePopoverRef.current.contains(target)
      ) {
        setOpenPopover(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenPopover(null);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openPopover]);

  // Lock background scroll on mobile (< 640px) while a filter overlay is open
  useEffect(() => {
    if (!openPopover) {
      document.body.style.overflow = '';
      return;
    }

    const mq = window.matchMedia('(max-width: 639px)');
    const syncScrollLock = () => {
      document.body.style.overflow = mq.matches ? 'hidden' : '';
    };
    syncScrollLock();

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', syncScrollLock);
    }

    return () => {
      if (typeof mq.removeEventListener === 'function') {
        mq.removeEventListener('change', syncScrollLock);
      }
      document.body.style.overflow = '';
    };
  }, [openPopover]);

  const handleApplyPrice = (e: FormEvent) => {
    e.preventDefault();
    const minStr = minDraft.trim();
    const maxStr = maxDraft.trim();

    let minVal: number | null = null;
    let maxVal: number | null = null;

    if (minStr !== '') {
      const parsedMin = Number(minStr);
      if (!Number.isFinite(parsedMin) || parsedMin < 0) {
        setPriceError('Min price cannot be negative.');
        return;
      }
      minVal = Math.round(parsedMin);
    }

    if (maxStr !== '') {
      const parsedMax = Number(maxStr);
      if (!Number.isFinite(parsedMax) || parsedMax < 0) {
        setPriceError('Max price cannot be negative.');
        return;
      }
      maxVal = Math.round(parsedMax);
    }

    if (minVal !== null && maxVal !== null && minVal > maxVal) {
      setPriceError('Min price cannot exceed Max price');
      return;
    }

    setPriceError(null);
    onPriceRangeChange({ min: minVal, max: maxVal });
    setOpenPopover(null);
  };

  const handleClearPrice = () => {
    setMinDraft('');
    setMaxDraft('');
    setPriceError(null);
    onPriceRangeChange({ min: null, max: null });
    setOpenPopover(null);
  };

  const handleApplyArea = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = areaDraft.trim();
    setLocationError(null);
    if (!trimmed) {
      onAreaChange('', null);
    } else {
      const keepDetected =
        detectedLocation &&
        detectedLocation.label.toLowerCase() === trimmed.toLowerCase()
          ? detectedLocation
          : null;
      onAreaChange(trimmed, keepDetected);
    }
    setOpenPopover(null);
  };

  const handleClearArea = () => {
    setAreaDraft('');
    setLocationError(null);
    onAreaChange('', null);
    setOpenPopover(null);
  };

  const handleUseCurrentLocation = () => {
    if (isDetectingLocation) return;
    setLocationError(null);

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      const msg = 'Geolocation is not supported in this browser. Type your area manually instead.';
      setLocationError(msg);
      onLocationToast(msg, 'error');
      return;
    }

    setIsDetectingLocation(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        let label = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

        try {
          const controller = new AbortController();
          const timer = window.setTimeout(() => controller.abort(), 7000);
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
              String(lat)
            )}&lon=${encodeURIComponent(String(lng))}`,
            {
              signal: controller.signal,
              headers: { Accept: 'application/json' },
            }
          );
          window.clearTimeout(timer);

          if (response.ok) {
            const data = (await response.json()) as Record<string, unknown>;
            label = buildLocationLabel(data, lat, lng);
          }
        } catch {
          // Safe fallback to formatted coordinates when reverse-geocoding fails or is offline
        }

        const detected: DetectedLocation = { label, lat, lng };
        setAreaDraft(label);
        onAreaChange(label, detected);
        setIsDetectingLocation(false);
        onLocationToast(`Location detected: ${label}`, 'success');
      },
      (err) => {
        setIsDetectingLocation(false);
        let msg = 'Could not detect location. Please type your area manually.';
        if (err.code === err.PERMISSION_DENIED) {
          msg = 'Location permission denied. You can type your city or area manually instead.';
        } else if (err.code === err.TIMEOUT) {
          msg = 'Location request timed out. Please try again or type your area manually.';
        }
        setLocationError(msg);
        onLocationToast(msg, 'error');
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  const hasPriceFilter = priceRange.min !== null || priceRange.max !== null;
  const hasAreaFilter = selectedArea.trim().length > 0;
  const areaButtonLabel = hasAreaFilter ? selectedArea.trim() : 'All Areas';
  const priceButtonLabel = formatPriceButtonLabel(priceRange);

  return (
    <section
      aria-label="Feed filters and sorting"
      className="mx-auto w-full max-w-xl px-4 pb-3 pt-4 sm:px-0"
    >
      {/* Top compact filter pills row */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onAvailableOnlyChange(!availableOnly)}
          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
            availableOnly
              ? 'border-emerald-600/30 bg-[#ECFDF5] text-[#047857] dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'border-[#E2E8F0] bg-white text-slate-700 hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:bg-slate-700'
          }`}
        >
          {availableOnly && <Check className="h-3 w-3" strokeWidth={2.5} />}
          Available Only
        </button>

        <button
          type="button"
          onClick={() => onFeedViewChange(feedView === 'saved' ? 'all' : 'saved')}
          className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
            feedView === 'saved'
              ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-400'
              : 'border-[#E2E8F0] bg-white text-slate-700 hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:bg-slate-700'
          }`}
        >
          <Bookmark
            className="h-3.5 w-3.5"
            fill={feedView === 'saved' ? 'currentColor' : 'none'}
          />
          Saved ({savedCount})
        </button>
      </div>

      {/* Area popover + Custom Min–Max Price popover + Sort dropdown */}
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {/* Area Popover */}
        <div className="relative flex-1 min-w-[130px] sm:flex-none" ref={areaPopoverRef}>
          <button
            type="button"
            onClick={() => setOpenPopover((prev) => (prev === 'area' ? null : 'area'))}
            aria-expanded={openPopover === 'area'}
            aria-haspopup="dialog"
            className={`flex h-9 w-full items-center justify-between gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors sm:w-auto sm:max-w-[190px] sm:min-w-[138px] ${
              hasAreaFilter
                ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:bg-slate-100 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-slate-700'
            }`}
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 opacity-80" />
              <span className="truncate">{areaButtonLabel}</span>
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 opacity-70 transition-transform ${
                openPopover === 'area' ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openPopover === 'area' && (
            <div
              onClick={(e) => {
                if (e.target === e.currentTarget) setOpenPopover(null);
              }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 sm:absolute sm:inset-auto sm:left-0 sm:right-auto sm:top-full sm:mt-2 sm:block sm:bg-transparent sm:p-0"
            >
              <div
                role="dialog"
                aria-label="Filter by area or live location"
                className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xl dark:border-[#334155] dark:bg-[#1E293B] sm:w-80 sm:max-w-[calc(100vw-2rem)]"
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Filter by City or Area
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenPopover(null)}
                    aria-label="Close area filter"
                    className="rounded-lg p-1 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <form onSubmit={handleApplyArea} className="space-y-3">
                  <div>
                    <label
                      htmlFor="filter-area-input"
                      className="mb-1 block text-[11px] font-semibold text-[#64748B] dark:text-[#CBD5E1]"
                    >
                      Enter any city or neighborhood
                    </label>
                    <input
                      id="filter-area-input"
                      type="text"
                      value={areaDraft}
                      onChange={(e) => {
                        setAreaDraft(e.target.value);
                        if (locationError) setLocationError(null);
                      }}
                      placeholder="e.g., Gulberg, Lahore or Clifton"
                      className="h-9 w-full min-w-0 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={isDetectingLocation}
                    className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-[#2563EB]/30 bg-blue-50/70 px-3 text-xs font-semibold text-[#2563EB] transition-colors hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-65 dark:border-blue-500/40 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-900/50"
                  >
                    {isDetectingLocation ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Detecting...
                      </>
                    ) : (
                      <>
                        <MapPin className="h-3.5 w-3.5" />
                        Use My Current Location
                      </>
                    )}
                  </button>

                  {detectedLocation && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/70 bg-[#ECFDF5]/70 px-2.5 py-2 text-[11px] dark:border-emerald-800/60 dark:bg-emerald-950/40">
                      <span className="truncate font-medium text-[#047857] dark:text-emerald-300">
                        {detectedLocation.label}
                      </span>
                      <a
                        href={`https://www.google.com/maps?q=${detectedLocation.lat},${detectedLocation.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                      >
                        Open in Google Maps
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}

                  {locationError && (
                    <p className="text-[11px] font-medium leading-snug text-[#B91C1C] dark:text-red-400">
                      {locationError}
                    </p>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleClearArea}
                      className="h-9 flex-1 rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-slate-700"
                    >
                      Clear
                    </button>
                    <button
                      type="submit"
                      className="h-9 flex-1 rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                    >
                      Apply
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Custom Min–Max Price Popover */}
        <div className="relative flex-1 min-w-[125px] sm:flex-none" ref={pricePopoverRef}>
          <button
            type="button"
            onClick={() => setOpenPopover((prev) => (prev === 'price' ? null : 'price'))}
            aria-expanded={openPopover === 'price'}
            aria-haspopup="dialog"
            className={`flex h-9 w-full items-center justify-between gap-1.5 rounded-xl border px-3 text-xs font-medium tabular-nums transition-colors sm:w-auto sm:min-w-[132px] ${
              hasPriceFilter
                ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:bg-slate-100 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-slate-700'
            }`}
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 opacity-80" />
              <span className="truncate">{priceButtonLabel}</span>
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 opacity-70 transition-transform ${
                openPopover === 'price' ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openPopover === 'price' && (
            <div
              onClick={(e) => {
                if (e.target === e.currentTarget) setOpenPopover(null);
              }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 sm:absolute sm:inset-auto sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:block sm:bg-transparent sm:p-0"
            >
              <div
                role="dialog"
                aria-label="Filter by custom daily price range"
                className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xl dark:border-[#334155] dark:bg-[#1E293B] sm:w-80 sm:max-w-[calc(100vw-2rem)]"
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Custom Daily Price Range
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenPopover(null)}
                    aria-label="Close price filter"
                    className="rounded-lg p-1 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <form onSubmit={handleApplyPrice} className="space-y-3" noValidate>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="min-w-0">
                      <label
                        htmlFor="filter-min-price"
                        className="mb-1 block text-[11px] font-semibold text-[#64748B] dark:text-[#CBD5E1]"
                      >
                        Min Price (Rs.)
                      </label>
                      <input
                        id="filter-min-price"
                        type="number"
                        min="0"
                        step="1"
                        inputMode="numeric"
                        value={minDraft}
                        onChange={(e) => {
                          setMinDraft(e.target.value);
                          if (priceError) setPriceError(null);
                        }}
                        placeholder="0"
                        className="h-9 w-full min-w-0 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A] placeholder:text-[#64748B] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400"
                      />
                    </div>
                    <div className="min-w-0">
                      <label
                        htmlFor="filter-max-price"
                        className="mb-1 block text-[11px] font-semibold text-[#64748B] dark:text-[#CBD5E1]"
                      >
                        Max Price (Rs.)
                      </label>
                      <input
                        id="filter-max-price"
                        type="number"
                        min="0"
                        step="1"
                        inputMode="numeric"
                        value={maxDraft}
                        onChange={(e) => {
                          setMaxDraft(e.target.value);
                          if (priceError) setPriceError(null);
                        }}
                        placeholder="Any"
                        className="h-9 w-full min-w-0 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A] placeholder:text-[#64748B] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400"
                      />
                    </div>
                  </div>

                  {priceError && (
                    <p className="text-[11px] font-medium text-[#B91C1C] dark:text-red-400">
                      {priceError}
                    </p>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleClearPrice}
                      className="h-9 flex-1 rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-slate-700"
                    >
                      Clear
                    </button>
                    <button
                      type="submit"
                      className="h-9 flex-1 rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                    >
                      Apply
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Sort Dropdown */}
        <div className="relative flex-1 min-w-[140px] sm:ml-auto sm:flex-none">
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            aria-label="Sort listings"
            className="h-9 w-full appearance-none rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-3 pr-8 text-xs font-medium text-[#0F172A] transition-colors hover:bg-slate-100 focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-slate-700 dark:focus:bg-[#1E293B] sm:w-auto sm:min-w-[162px]"
          >
            <option value="most-relevant">Sort: Most Relevant</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B] dark:text-slate-400"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Subtle detected location quick link outside popover */}
      {hasAreaFilter && detectedLocation && selectedArea.toLowerCase() === detectedLocation.label.toLowerCase() && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#64748B] dark:text-[#CBD5E1]">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3 text-[#2563EB] dark:text-blue-400" />
            Showing near <strong className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">{detectedLocation.label}</strong>
          </span>
          <a
            href={`https://www.google.com/maps?q=${detectedLocation.lat},${detectedLocation.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
          >
            Open in Google Maps
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}
    </section>
  );
}
