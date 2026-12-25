import { useEffect, useRef, useState } from 'react';
import { Bell, BellOff, ChevronRight, Moon, Settings, Sun, Trash2, Video, X } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  notificationsEnabled: boolean;
  darkMode: boolean;
  galleryCount: number;
  onToggleNotifications: (enabled: boolean) => void;
  onToggleDarkMode: (enabled: boolean) => void;
  onOpenPersonalGallery: () => void;
  onDeleteAccount: () => void;
  onClose: () => void;
}

export function SettingsModal({
  isOpen,
  notificationsEnabled,
  darkMode,
  galleryCount,
  onToggleNotifications,
  onToggleDarkMode,
  onOpenPersonalGallery,
  onDeleteAccount,
  onClose,
}: SettingsModalProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const cancelDeleteBtnRef = useRef<HTMLButtonElement | null>(null);

  // Auto-reset Delete Account inline confirmation whenever modal opens/closes
  useEffect(() => {
    setConfirmDelete(false);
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

  // Safe keyboard default: focus Cancel when opening destructive confirmation
  useEffect(() => {
    if (confirmDelete) {
      cancelDeleteBtnRef.current?.focus();
    }
  }, [confirmDelete]);

  if (!isOpen) return null;

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] dark:bg-slate-950/75 md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-panel relative w-full overflow-hidden rounded-t-2xl bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B] md:max-w-md md:rounded-2xl md:border md:border-[#E2E8F0]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4 dark:border-[#334155]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-[#0F172A] dark:bg-[#0F172A] dark:text-[#F8FAFC]">
              <Settings className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="settings-modal-title"
                className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                Settings
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#CBD5E1]">
                Manage notifications, theme &amp; local device data
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            title="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F172A] transition-colors hover:bg-slate-200/80 dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-5 py-5">
          {/* Notifications Toggle */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#334155] dark:bg-[#0F172A]">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    notificationsEnabled
                      ? 'bg-blue-50 text-[#2563EB] dark:bg-blue-950/70 dark:text-blue-400'
                      : 'bg-slate-200/70 text-[#64748B] dark:bg-slate-800 dark:text-[#CBD5E1]'
                  }`}
                >
                  {notificationsEnabled ? (
                    <Bell className="h-4 w-4" />
                  ) : (
                    <BellOff className="h-4 w-4" />
                  )}
                </span>
                <div>
                  <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Push &amp; Chat Notifications
                  </p>
                  <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                    {notificationsEnabled
                      ? 'Unread badge counters are visible on Chats.'
                      : 'Notifications are muted — nav badges are hidden.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={notificationsEnabled}
                aria-label="Toggle Push & Chat Notifications"
                onClick={() => onToggleNotifications(!notificationsEnabled)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                  notificationsEnabled ? 'bg-[#2563EB]' : 'bg-slate-300 dark:bg-slate-600'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                    notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Dark Mode Toggle */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#334155] dark:bg-[#0F172A]">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    darkMode
                      ? 'bg-blue-950/70 text-blue-400'
                      : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  {darkMode ? (
                    <Moon className="h-4 w-4" />
                  ) : (
                    <Sun className="h-4 w-4" />
                  )}
                </span>
                <div>
                  <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Dark Mode
                  </p>
                  <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                    {darkMode
                      ? 'Easy on the eyes in low light.'
                      : 'Clean bright light theme active.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={darkMode}
                aria-label="Toggle Dark Mode"
                onClick={() => onToggleDarkMode(!darkMode)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                  darkMode ? 'bg-[#2563EB]' : 'bg-slate-300 dark:bg-slate-600'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                    darkMode ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Personal Gallery Entry Point */}
          <button
            type="button"
            onClick={onOpenPersonalGallery}
            className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-left transition-colors hover:border-[#2563EB]/40 hover:bg-blue-50/40 dark:border-[#334155] dark:bg-[#0F172A] dark:hover:border-blue-500/40 dark:hover:bg-slate-800/80"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                <Video className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                  Personal Gallery ({galleryCount})
                </p>
                <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                  Upload and manage handover proof videos.
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#64748B] dark:text-slate-400" />
          </button>

          {/* Delete Account Section */}
          <div className="rounded-xl border border-red-200/80 bg-[#FEF2F2]/60 p-4 dark:border-red-900/60 dark:bg-red-950/30">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-red-100 bg-white text-[#B91C1C] dark:border-red-900/60 dark:bg-[#0F172A] dark:text-red-400">
                <Trash2 className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Delete Account
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
                  {confirmDelete
                    ? 'Permanently clear your profile, ads, saved items, Personal Gallery, and chats on this device?'
                    : 'Clear all personal data stored on this device and return to the Sign In screen.'}
                </p>

                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-red-50 dark:border-red-800/70 dark:bg-[#0F172A] dark:text-red-400 dark:hover:bg-red-950/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Account
                  </button>
                ) : (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      ref={cancelDeleteBtnRef}
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="h-9 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={onDeleteAccount}
                      className="h-9 rounded-xl bg-[#B91C1C] px-3.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      Confirm Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
