import { FormEvent, useEffect, useState } from 'react';
import { MessageSquarePlus, X } from 'lucide-react';
import { FEEDBACK_CATEGORIES, FeedbackCategory } from '../types/rental';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (category: FeedbackCategory, message: string) => void;
}

export function FeedbackModal({ isOpen, onClose, onSubmit }: FeedbackModalProps) {
  const [category, setCategory] = useState<FeedbackCategory>('General');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Reset form draft whenever modal opens or closes without submitting
  useEffect(() => {
    setCategory('General');
    setMessage('');
    setError(null);
  }, [isOpen]);

  // Body scroll lock & Escape handler
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      setError('Please enter your thoughts or suggestions before submitting.');
      return;
    }
    onSubmit(category, trimmed);
    setCategory('General');
    setMessage('');
    setError(null);
  };

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] dark:bg-slate-950/75 md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-panel relative w-full overflow-hidden rounded-t-2xl bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B] md:max-w-md md:rounded-2xl md:border md:border-[#E2E8F0]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4 dark:border-[#334155]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
              <MessageSquarePlus className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="feedback-modal-title"
                className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                Send Feedback
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#CBD5E1]">
                Help us make Rentit even better
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close feedback modal"
            title="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F172A] transition-colors hover:bg-slate-200/80 dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5" noValidate>
          <div>
            <span className="mb-2 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Category
            </span>
            <div className="flex flex-wrap gap-2">
              {FEEDBACK_CATEGORIES.map((cat) => {
                const isActive = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'border-[#2563EB] bg-[#2563EB] text-white'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 hover:bg-slate-100 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="feedback-textarea"
              className="mb-1.5 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              Message <span className="text-[#B91C1C] dark:text-red-400">*</span>
            </label>
            <textarea
              id="feedback-textarea"
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Share your thoughts or suggestions for Rentit..."
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:bg-[#0F172A]"
            />
            {error && (
              <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-red-400">
                {error}
              </p>
            )}
          </div>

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
              Submit Feedback
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
