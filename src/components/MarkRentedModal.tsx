import { FormEvent, useEffect, useState } from 'react';
import { CalendarDays, X } from 'lucide-react';
import { RentalListing } from '../types/rental';
import { getTodayDateValue } from '../utils/formatters';

interface MarkRentedModalProps {
  listing: RentalListing | null;
  mode: 'mark' | 'edit';
  onClose: () => void;
  onConfirm: (
    listingId: string,
    startDate: string,
    endDate: string,
    renterNote: string
  ) => void;
}

export function MarkRentedModal({
  listing,
  mode,
  onClose,
  onConfirm,
}: MarkRentedModalProps) {
  const [startDate, setStartDate] = useState(getTodayDateValue());
  const [endDate, setEndDate] = useState(getTodayDateValue());
  const [renterNote, setRenterNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!listing) return;
    const today = getTodayDateValue();
    const initialStart = listing.rentalStartDate || today;
    const initialEnd =
      listing.rentalEndDate && listing.rentalEndDate >= initialStart
        ? listing.rentalEndDate
        : initialStart;

    setStartDate(initialStart);
    setEndDate(initialEnd);
    setRenterNote(listing.renterNote || '');
    setError(null);
  }, [listing, mode]);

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

  if (!listing) return null;

  const handleStartChange = (nextStart: string) => {
    setStartDate(nextStart);
    if (error) setError(null);
    if (nextStart && endDate < nextStart) {
      setEndDate(nextStart);
    }
  };

  const handleEndChange = (nextEnd: string) => {
    setEndDate(nextEnd);
    if (error) setError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      setError('Please select both a start date and an end date.');
      return;
    }
    if (endDate < startDate) {
      setError('End date cannot be earlier than start date.');
      return;
    }
    onConfirm(listing.id, startDate, endDate, renterNote.trim());
  };

  const isEditMode = mode === 'edit';

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] dark:bg-slate-950/75 md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mark-rented-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-panel relative w-full overflow-hidden rounded-t-2xl bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B] md:max-w-md md:rounded-2xl md:border md:border-[#E2E8F0]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4 dark:border-[#334155]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
              <CalendarDays className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="mark-rented-title"
                className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                {isEditMode ? 'Edit Rental Duration' : 'Mark as Rented'}
              </h2>
              <p className="max-w-[240px] truncate text-xs text-[#64748B] dark:text-[#CBD5E1]">
                {listing.title}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rental duration modal"
            title="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F172A] transition-colors hover:bg-slate-200/80 dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5" noValidate>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="mark-rented-start"
                className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                Start Date
              </label>
              <input
                id="mark-rented-start"
                type="date"
                value={startDate}
                onChange={(e) => handleStartChange(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:bg-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="mark-rented-end"
                className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                End Date
              </label>
              <input
                id="mark-rented-end"
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => handleEndChange(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:bg-[#0F172A]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="mark-rented-note"
              className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              Renter Name / Note{' '}
              <span className="font-normal text-[#64748B] dark:text-slate-400">(Optional)</span>
            </label>
            <input
              id="mark-rented-note"
              type="text"
              value={renterNote}
              onChange={(e) => setRenterNote(e.target.value)}
              placeholder="e.g., Booked by Ali"
              className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:bg-[#0F172A]"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C] dark:bg-red-950/50 dark:text-red-300">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-xl border border-[#E2E8F0] bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#1D4ED8]"
            >
              {isEditMode ? 'Save Changes' : 'Confirm Rented'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
