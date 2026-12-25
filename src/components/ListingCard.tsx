import { useState } from 'react';
import {
  Bookmark,
  Pencil,
  RefreshCw,
  Share2,
  Trash2,
} from 'lucide-react';
import { RentalListing } from '../types/rental';
import { formatPKR, getInitials, getRelativeTime } from '../utils/formatters';
import { ItemMedia } from './ItemMedia';

interface ListingCardProps {
  listing: RentalListing;
  isSaved: boolean;
  onOpenDetails: (listing: RentalListing) => void;
  onToggleSave: (id: string) => void;
  onShare: (listing: RentalListing) => void;
  onToggleAvailability: (id: string) => void;
  onEdit: (listing: RentalListing) => void;
  onDelete: (id: string) => void;
}

export function ListingCard({
  listing,
  isSaved,
  onOpenDetails,
  onToggleSave,
  onShare,
  onToggleAvailability,
  onEdit,
  onDelete,
}: ListingCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const hasVideo = Boolean(listing.videoUrl || listing.hasVideoDemo);
  const photoCount = listing.photoCount ?? (listing.gallery ? listing.gallery.length : 1);
  const mediaLabel =
    photoCount > 1 && hasVideo
      ? `${photoCount} photos · Video`
      : photoCount > 1
        ? `${photoCount} photos`
        : hasVideo
          ? 'Video'
          : null;

  return (
    <article className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-[0_4px_16px_rgba(15,23,42,0.06)] dark:border-[#334155] dark:bg-[#1E293B]">
      {/* Card Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${listing.avatarTint}`}
            aria-hidden="true"
          >
            {getInitials(listing.ownerName)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {listing.ownerName}
            </p>
            <p className="truncate text-xs text-[#64748B] dark:text-[#CBD5E1]">
              {listing.area} · {getRelativeTime(listing.createdAt)}
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${
            listing.isAvailable
              ? 'bg-[#ECFDF5] text-[#047857] dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-[#FEF2F2] text-[#B91C1C] dark:bg-red-950/50 dark:text-red-300'
          }`}
        >
          {listing.isAvailable ? 'Available' : 'Rented'}
        </span>
      </div>

      {/* Media Area (4:3) */}
      <div className="px-4">
        <button
          type="button"
          onClick={() => onOpenDetails(listing)}
          className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F8FAFC] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:bg-[#0F172A]"
          aria-label={`Open details for ${listing.title}`}
        >
          <div className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.015]">
            <ItemMedia listing={listing} />
          </div>

          {mediaLabel && (
            <span className="pointer-events-none absolute right-2.5 top-2.5 rounded-full bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              {mediaLabel}
            </span>
          )}
        </button>
      </div>

      {/* Action Row */}
      <div className="flex items-center justify-between px-4 pb-1 pt-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenDetails(listing)}
            className="rounded-lg bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-slate-200/70 dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-700 whitespace-nowrap"
          >
            View Details
          </button>
          <button
            type="button"
            onClick={() => onShare(listing)}
            aria-label={`Share ${listing.title}`}
            title="Share listing"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(listing.id)}
          aria-label={isSaved ? `Remove ${listing.title} from saved` : `Save ${listing.title}`}
          title={isSaved ? 'Remove from saved' : 'Save listing'}
          aria-pressed={isSaved}
          className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
            isSaved
              ? 'bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400'
              : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-slate-700 dark:hover:text-white'
          }`}
        >
          <Bookmark className="h-[18px] w-[18px]" fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Card Body */}
      <div className="px-4 pb-4 pt-1">
        <h2 className="truncate text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          <button
            type="button"
            onClick={() => onOpenDetails(listing)}
            className="w-full truncate text-left transition-colors hover:text-[#2563EB] dark:hover:text-blue-400"
          >
            {listing.title}
          </button>
        </h2>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="text-[15px] font-bold text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
            {formatPKR(listing.dailyRate)}
            <span className="text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]"> / day</span>
          </span>
          <span className="rounded-md bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#64748B] tabular-nums dark:bg-[#0F172A] dark:text-[#CBD5E1]">
            Deposit: {formatPKR(listing.deposit)} refundable
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
          {listing.description}{' '}
        </p>
        <button
          type="button"
          onClick={() => onOpenDetails(listing)}
          className="mt-0.5 text-xs font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8] dark:text-blue-400 dark:hover:text-blue-300"
        >
          ...more
        </button>
      </div>

      {/* Owner controls for user-created listings */}
      {listing.isUserCreated && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-[#F8FAFC]/70 px-4 py-2.5 dark:border-[#334155] dark:bg-[#0F172A]/60">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleAvailability(listing.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:text-[#0F172A] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:bg-slate-700 dark:hover:text-white whitespace-nowrap"
            >
              <RefreshCw className="h-3 w-3" />
              {listing.isAvailable ? 'Mark Rented' : 'Mark Available'}
            </button>
            <button
              type="button"
              onClick={() => onEdit(listing)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2563EB]/40 hover:text-[#2563EB] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:border-blue-500/50 dark:hover:text-blue-400 whitespace-nowrap"
            >
              <Pencil className="h-3 w-3" />
              Edit
            </button>
          </div>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label={`Delete ${listing.title}`}
              title="Delete listing"
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-[#64748B] transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C] dark:text-[#CBD5E1] dark:hover:bg-red-950/50 dark:hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-medium text-[#B91C1C] dark:text-red-300">
                Delete?
              </span>
              <button
                type="button"
                onClick={() => onDelete(listing.id)}
                className="rounded-lg bg-[#B91C1C] px-2.5 py-1 text-[11px] font-semibold text-white transition-opacity hover:opacity-90"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:bg-slate-700"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
