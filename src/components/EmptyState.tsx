import { Bookmark, PackageSearch } from 'lucide-react';
import { FeedView } from '../types/rental';

interface EmptyStateProps {
  feedView: FeedView;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function EmptyState({
  feedView,
  hasActiveFilters,
  onResetFilters,
}: EmptyStateProps) {
  const isSaved = feedView === 'saved';

  const Icon = isSaved ? Bookmark : PackageSearch;
  const heading = isSaved
    ? 'No saved items yet'
    : 'No matching rentals found';
  const body = isSaved
    ? 'Tap the bookmark icon on any listing to save it here for quick access later.'
    : 'Try clearing a filter, adjusting your price range, or searching a different keyword or area.';

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-6 py-14 text-center dark:border-[#334155] dark:bg-[#1E293B]">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white text-[#2563EB] shadow-sm dark:border-[#334155] dark:bg-[#0F172A] dark:text-blue-400">
        <Icon className="h-6 w-6" strokeWidth={1.9} />
      </div>
      <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">{heading}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-[#64748B] dark:text-[#CBD5E1]">{body}</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={onResetFilters}
          className="h-10 rounded-full bg-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/15 transition-colors hover:bg-[#1D4ED8]"
        >
          {hasActiveFilters ? 'Clear Filters' : 'Show All Listings'}
        </button>
      </div>
    </div>
  );
}
