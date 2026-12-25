import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  Share2,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { GallerySlide, RentalListing, RentalRequest } from '../types/rental';
import {
  addDaysToDateValue,
  calculateRentalDays,
  formatPKR,
  formatReadableDate,
  formatShortDate,
  formatTelHref,
  getDefaultRentalDates,
  getInitials,
  getTodayDateValue,
  sanitizeExternalUrl,
} from '../utils/formatters';
import { ItemMedia } from './ItemMedia';

interface ItemDetailsModalProps {
  listing: RentalListing | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onShare: (listing: RentalListing) => void;
  onChatOnRentit: (payload: Omit<RentalRequest, 'id' | 'createdAt' | 'status'>) => void;
}

export function ItemDetailsModal({
  listing,
  isSaved,
  onClose,
  onToggleSave,
  onShare,
  onChatOnRentit,
}: ItemDetailsModalProps) {
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [mediaMode, setMediaMode] = useState<'gallery' | 'video'>('gallery');
  const [startDate, setStartDate] = useState(() => getDefaultRentalDates().startDate);
  const [endDate, setEndDate] = useState(() => getDefaultRentalDates().endDate);

  const today = useMemo(() => getTodayDateValue(), []);

  useEffect(() => {
    if (!listing) return;
    setActiveSlideIdx(0);
    setMediaMode('gallery');
    const defaults = getDefaultRentalDates();
    setStartDate(defaults.startDate);
    setEndDate(defaults.endDate);
  }, [listing]);

  useEffect(() => {
    if (!listing) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [listing, onClose]);

  const slides: GallerySlide[] = useMemo(() => {
    if (!listing) return [];
    if (listing.gallery && listing.gallery.length > 0) {
      return listing.gallery;
    }
    if (listing.imageUrl) {
      return [{ type: 'image', src: listing.imageUrl, caption: listing.title }];
    }
    if (listing.artworkKey) {
      return [{ type: 'artwork', artworkKey: listing.artworkKey, caption: listing.title }];
    }
    return [{ type: 'kit-summary', caption: 'Included items summary' }];
  }, [listing]);

  if (!listing) return null;

  const safeVideoUrl = sanitizeExternalUrl(listing.videoUrl);
  const hasVideo = Boolean(safeVideoUrl || listing.hasVideoDemo);
  const weeklyRateEstimate = Math.round(listing.dailyRate * 7 * 0.9);
  const rentalDays = calculateRentalDays(startDate, endDate);
  const rentTotal = rentalDays * listing.dailyRate;

  const handleStartDateChange = (nextStart: string) => {
    if (!nextStart) return;
    const clampedStart = nextStart < today ? today : nextStart;
    setStartDate(clampedStart);
    if (endDate < clampedStart) {
      setEndDate(addDaysToDateValue(clampedStart, 1));
    }
  };

  const handleEndDateChange = (nextEnd: string) => {
    if (!nextEnd) return;
    setEndDate(nextEnd < startDate ? startDate : nextEnd);
  };

  const currentSlide = slides[activeSlideIdx] ?? slides[0];

  const handlePrev = () => {
    setActiveSlideIdx((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveSlideIdx((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] dark:bg-slate-950/75 md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-details-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-panel relative flex h-full w-full flex-col overflow-hidden bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B] md:h-auto md:max-h-[90vh] md:max-w-3xl md:rounded-2xl md:border md:border-[#E2E8F0]">
        {/* Sticky modal header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#E2E8F0] bg-white px-4 py-3 dark:border-[#334155] dark:bg-[#1E293B] sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]">
              {listing.category} · {listing.area}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onShare(listing)}
              aria-label="Share listing"
              title="Share listing"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-slate-700 dark:hover:text-white"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onToggleSave(listing.id)}
              aria-label={isSaved ? 'Remove from saved' : 'Save listing'}
              title={isSaved ? 'Remove from saved' : 'Save listing'}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                isSaved
                  ? 'bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400'
                  : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-slate-700 dark:hover:text-white'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details modal"
              title="Close"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F172A] transition-colors hover:bg-slate-200/80 dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable modal body */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {/* Media mode switch for items with video */}
          {hasVideo && (
            <div className="mb-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMediaMode('gallery')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  mediaMode === 'gallery'
                    ? 'bg-[#0F172A] text-white dark:bg-[#F8FAFC] dark:text-[#0F172A]'
                    : 'bg-[#F8FAFC] text-slate-600 hover:bg-slate-200/70 dark:bg-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-slate-700'
                }`}
              >
                Photos ({slides.length})
              </button>
              <button
                type="button"
                onClick={() => setMediaMode('video')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  mediaMode === 'video'
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#F8FAFC] text-slate-600 hover:bg-slate-200/70 dark:bg-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-slate-700'
                }`}
              >
                <Play className="h-3 w-3" fill="currentColor" />
                Video Preview
              </button>
            </div>
          )}

          {/* Media gallery */}
          {mediaMode === 'gallery' ? (
            <div>
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A]">
                <ItemMedia listing={listing} slide={currentSlide} />

                {slides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous photo"
                      title="Previous photo"
                      className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0F172A] shadow-md backdrop-blur-sm transition-transform hover:scale-105 dark:bg-slate-900/85 dark:text-white"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next photo"
                      title="Next photo"
                      className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0F172A] shadow-md backdrop-blur-sm transition-transform hover:scale-105 dark:bg-slate-900/85 dark:text-white"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <span className="absolute bottom-3 right-3 rounded-full bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm tabular-nums">
                      {activeSlideIdx + 1} / {slides.length}
                    </span>
                  </>
                )}
              </div>

              {slides.length > 1 && (
                <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1">
                  {slides.map((slide, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveSlideIdx(idx)}
                      aria-label={`View slide ${idx + 1}: ${slide.caption}`}
                      className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                        idx === activeSlideIdx
                          ? 'border-[#2563EB] ring-2 ring-blue-100 dark:ring-blue-900/60'
                          : 'border-[#E2E8F0] opacity-75 hover:opacity-100 dark:border-[#334155]'
                      }`}
                    >
                      {slide.type === 'kit-summary' ? (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-[#EFF6FF] p-1 text-[10px] font-semibold text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
                          <CheckCircle2 className="mb-0.5 h-4 w-4" />
                          <span>Kit List</span>
                        </div>
                      ) : slide.type === 'spec-sheet' ? (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-[#0F172A] p-1 text-[10px] font-semibold text-white">
                          <span>Specs</span>
                        </div>
                      ) : (
                        <ItemMedia listing={listing} slide={slide} compact />
                      )}
                    </button>
                  ))}
                </div>
              )}
              {currentSlide?.caption && (
                <p className="mt-1.5 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                  {currentSlide.caption}
                </p>
              )}
            </div>
          ) : (
            <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F172A] p-6 text-center text-white">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm">
                <Play className="ml-0.5 h-6 w-6" fill="currentColor" />
              </div>
              <p className="mt-3 text-base font-semibold">
                {listing.videoPreviewLabel || 'Item Video Walkthrough'}
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-300">
                {safeVideoUrl
                  ? 'External video clip provided by the owner for condition verification.'
                  : 'Ask the owner directly in Rentit Chat for a quick condition walkthrough video before pickup.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                {safeVideoUrl ? (
                  <a
                    href={safeVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                  >
                    Open Video Link
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onChatOnRentit({
                        itemId: listing.id,
                        itemTitle: listing.title,
                        itemCategory: listing.category,
                        thumbnailUrl: listing.imageUrl,
                        artworkKey: listing.artworkKey,
                        ownerName: listing.ownerName,
                        ownerPhone: listing.ownerPhone,
                        dailyRate: listing.dailyRate,
                        startDate,
                        endDate,
                        days: rentalDays,
                        rentTotal,
                        deposit: listing.deposit,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Ask Owner in Chat
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMediaMode('gallery')}
                  className="rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Back to Photos
                </button>
              </div>
            </div>
          )}

          {/* Header info & status */}
          <div className="mt-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span
                className={`rounded-full px-2.5 py-1 ${
                  listing.isAvailable
                    ? 'bg-[#ECFDF5] text-[#047857] dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-[#FEF2F2] text-[#B91C1C] dark:bg-red-950/50 dark:text-red-300'
                }`}
              >
                {listing.isAvailable ? 'Available' : 'Rented'}
              </span>
              {!listing.isAvailable && listing.rentalEndDate && (
                <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-medium text-[#64748B] tabular-nums dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#CBD5E1]">
                  Currently rented until {formatShortDate(listing.rentalEndDate)}
                </span>
              )}
              <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-slate-700 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#CBD5E1]">
                {listing.category}
              </span>
              <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-slate-700 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#CBD5E1]">
                {listing.condition}
              </span>
            </div>

            <h2
              id="item-details-title"
              className="mt-2.5 text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-2xl"
            >
              {listing.title}
            </h2>
          </div>

          {/* Pricing Breakdown Box */}
          <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#334155] dark:bg-[#0F172A] sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]">
                Daily Rate
              </p>
              <p className="mt-0.5 text-lg font-bold text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                {formatPKR(listing.dailyRate)}
                <span className="text-xs font-normal text-[#64748B] dark:text-[#CBD5E1]">
                  {' '}
                  / day
                </span>
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]">
                Weekly Estimate (10% off)
              </p>
              <p className="mt-0.5 text-lg font-bold text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                {formatPKR(weeklyRateEstimate)}
                <span className="text-xs font-normal text-[#64748B] dark:text-[#CBD5E1]">
                  {' '}
                  / wk
                </span>
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]">
                Security Deposit
              </p>
              <p className="mt-0.5 text-lg font-bold text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                {formatPKR(listing.deposit)}
                <span className="ml-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  refundable
                </span>
              </p>
            </div>
          </div>

          {/* Rental Date & Cost Estimator (Available items) */}
          {listing.isAvailable && (
            <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50/40 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                <CalendarDays className="h-4 w-4 text-[#2563EB] dark:text-blue-400" />
                Rental Dates & Cost Estimator
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="rent-start-date"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-[#CBD5E1]"
                  >
                    Start Date
                  </label>
                  <input
                    id="rent-start-date"
                    type="date"
                    value={startDate}
                    min={today}
                    onChange={(e) => handleStartDateChange(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none tabular-nums dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rent-end-date"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-[#CBD5E1]"
                  >
                    End Date
                  </label>
                  <input
                    id="rent-end-date"
                    type="date"
                    value={endDate}
                    min={startDate}
                    onChange={(e) => handleEndDateChange(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none tabular-nums dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-blue-100 pt-3 text-sm dark:border-blue-900/50">
                <div className="text-xs text-[#64748B] dark:text-[#CBD5E1]">
                  <span className="font-semibold text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                    {rentalDays} {rentalDays === 1 ? 'day' : 'days'}
                  </span>{' '}
                  ({formatReadableDate(startDate)} → {formatReadableDate(endDate)})
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#64748B] dark:text-[#CBD5E1]">
                    Estimated Rent Total:{' '}
                    <span className="text-sm font-bold text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                      {formatPKR(rentTotal)}
                    </span>
                  </p>
                  <p className="text-[11px] text-[#64748B] tabular-nums dark:text-slate-400">
                    + {formatPKR(listing.deposit)} refundable security deposit
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Description & Details */}
          <div className="mt-5">
            <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Description
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#CBD5E1]">
              {listing.description}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 dark:border-[#334155] sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Item Details
              </h3>
              <dl className="mt-2 space-y-2 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B] dark:text-[#CBD5E1]">Condition</dt>
                  <dd className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                    {listing.condition}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B] dark:text-[#CBD5E1]">Brand / Model</dt>
                  <dd className="text-right font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                    {listing.brandModel || 'Standard listing'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B] dark:text-[#CBD5E1]">Pickup Area</dt>
                  <dd className="text-right font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                    {listing.area}
                  </dd>
                </div>
              </dl>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                What’s Included
              </h3>
              <ul className="mt-2 space-y-1.5">
                {listing.whatsIncluded.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-sm text-slate-600 dark:text-[#CBD5E1]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Rental Terms */}
          <div className="mt-5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#334155] dark:bg-[#0F172A]">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              <ShieldCheck className="h-4 w-4 text-[#2563EB] dark:text-blue-400" />
              Rental Terms
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
              <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Minimum Rental:
              </span>{' '}
              {listing.minRentalDays ?? 1} {(listing.minRentalDays ?? 1) === 1 ? 'day' : 'days'} ·{' '}
              <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Verification:
              </span>{' '}
              {listing.pickupRequirement || 'Original CNIC verification + refundable deposit'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
              <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Pickup / Return:
              </span>{' '}
              {listing.pickupNote || 'Self-pickup or rider delivery at renter’s cost'}
            </p>
          </div>

          {/* Owner Card */}
          <div className="mt-5 rounded-2xl border border-[#E2E8F0] bg-white p-4 dark:border-[#334155] dark:bg-[#0F172A]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${listing.avatarTint}`}
                >
                  {getInitials(listing.ownerName)}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {listing.ownerName}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                      <Star className="h-3.5 w-3.5 text-amber-500" fill="currentColor" />
                      {listing.ownerRating.toFixed(1)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Member since {listing.ownerMemberSince}</span>
                  </div>
                </div>
              </div>

              <div className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]">
                <MapPin className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                {listing.area}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky action footer */}
        <div className="shrink-0 border-t border-[#E2E8F0] bg-white px-4 py-3 dark:border-[#334155] dark:bg-[#1E293B] sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {listing.isAvailable ? (
              <button
                type="button"
                onClick={() =>
                  onChatOnRentit({
                    itemId: listing.id,
                    itemTitle: listing.title,
                    itemCategory: listing.category,
                    thumbnailUrl: listing.imageUrl,
                    artworkKey: listing.artworkKey,
                    ownerName: listing.ownerName,
                    ownerPhone: listing.ownerPhone,
                    dailyRate: listing.dailyRate,
                    startDate,
                    endDate,
                    days: rentalDays,
                    rentTotal,
                    deposit: listing.deposit,
                  })
                }
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on Rentit
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex h-11 flex-1 cursor-not-allowed items-center justify-center rounded-xl bg-slate-100 px-5 text-sm font-semibold text-slate-400 dark:bg-slate-800 dark:text-slate-500"
              >
                Currently Rented Out
              </button>
            )}

            <div className="flex gap-2">
              <a
                href={formatTelHref(listing.ownerPhone)}
                className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-700 sm:flex-none whitespace-nowrap"
              >
                <Phone className="h-4 w-4 text-[#2563EB] dark:text-blue-400" />
                Call
              </a>
              <button
                type="button"
                onClick={() => onToggleSave(listing.id)}
                aria-label={isSaved ? 'Remove from saved' : 'Save listing'}
                title={isSaved ? 'Remove from saved' : 'Save listing'}
                className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                  isSaved
                    ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-400'
                    : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-700'
                }`}
              >
                <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                {isSaved ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
