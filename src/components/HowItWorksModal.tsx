import { useEffect } from 'react';
import {
  AlertTriangle,
  IdCard,
  MapPin,
  MessageCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HowItWorksModal({ isOpen, onClose }: HowItWorksModalProps) {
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

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] dark:bg-slate-950/75 md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-it-works-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-panel relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B] md:max-w-2xl md:rounded-2xl md:border md:border-[#E2E8F0]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#E2E8F0] px-5 py-4 dark:border-[#334155] sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="how-it-works-title"
                className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]"
              >
                How Rentit Works &amp; Safety
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#CBD5E1]">
                Simple peer-to-peer rentals built on trust and clarity
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close How Rentit Works & Safety modal"
            title="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F172A] transition-colors hover:bg-slate-200/80 dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Section 1: How Rentit Works (4 Simple Steps) */}
          <section>
            <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              How Rentit Works (4 Simple Steps)
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#334155] dark:bg-[#0F172A]">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white tabular-nums">
                    1
                  </span>
                  <Search className="h-4 w-4 text-[#2563EB] dark:text-blue-400" />
                </div>
                <h4 className="mt-2.5 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Find What You Need
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
                  Browse listings by category, custom price range, or area to find the item you want to borrow.
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#334155] dark:bg-[#0F172A]">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white tabular-nums">
                    2
                  </span>
                  <MessageCircle className="h-4 w-4 text-[#2563EB] dark:text-blue-400" />
                </div>
                <h4 className="mt-2.5 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Chat &amp; Finalize Terms
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
                  Message the owner directly through Rentit Chat to agree on the{' '}
                  <strong className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    per-day rent
                  </strong>
                  ,{' '}
                  <strong className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    security deposit
                  </strong>
                  , and a{' '}
                  <strong className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    public meeting place
                  </strong>
                  .
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#334155] dark:bg-[#0F172A]">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white tabular-nums">
                    3
                  </span>
                  <Video className="h-4 w-4 text-[#2563EB] dark:text-blue-400" />
                </div>
                <h4 className="mt-2.5 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Record a Handover Video
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
                  At the meeting point, record a complete video of the item&apos;s condition, clearly showing and mentioning any existing defects. Upload it to your{' '}
                  <strong className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    Personal Gallery
                  </strong>{' '}
                  in your Profile tab and link the owner&apos;s Rentit profile.
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#334155] dark:bg-[#0F172A]">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white tabular-nums">
                    4
                  </span>
                  <RotateCcw className="h-4 w-4 text-[#2563EB] dark:text-blue-400" />
                </div>
                <h4 className="mt-2.5 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Return in the Same Condition
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
                  Return the item on time in the exact condition shown in your handover video to receive your full security deposit back.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Important Safety Rules */}
          <section>
            <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Important Safety Rules
            </h3>
            <div className="mt-3 space-y-2.5">
              <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#334155] dark:bg-[#0F172A]">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#047857] dark:bg-emerald-950/60 dark:text-emerald-300">
                  <IdCard className="h-4 w-4" />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    CNIC Verification First
                  </h4>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
                    Owners should take an{' '}
                    <strong className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      original CNIC copy
                    </strong>{' '}
                    (and verify identity) before handing over the product.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#334155] dark:bg-[#0F172A]">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Damage &amp; Deposit Policy
                  </h4>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
                    The handover video protects both sides. If the product is returned damaged compared to the condition recorded in the video, the{' '}
                    <strong className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      owner has the right to deduct the repair cost from the security deposit
                    </strong>
                    .
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#334155] dark:bg-[#0F172A]">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Meet Safely
                  </h4>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
                    Always inspect the item in person and meet in a well-lit, public location before paying rent or deposits.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Bottom Disclaimer Callout Box */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3.5 text-xs italic leading-relaxed text-[#64748B] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#CBD5E1]">
            “Rentit is a peer-to-peer listing platform. All payments, deposits, and handovers happen directly between owners and renters—always inspect items and verify identity before paying.”
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end border-t border-[#E2E8F0] bg-white px-5 py-3.5 dark:border-[#334155] dark:bg-[#1E293B] sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl bg-[#2563EB] px-6 text-sm font-semibold text-white shadow-sm shadow-blue-600/15 transition-colors hover:bg-[#1D4ED8]"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
