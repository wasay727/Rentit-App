import { FormEvent, useEffect, useState } from 'react';
import {
  Bookmark,
  ChevronRight,
  LogOut,
  MapPin,
  MessageSquarePlus,
  Pencil,
  Phone,
  Settings,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import { UserProfile } from '../types/rental';
import { getInitials } from '../utils/formatters';

interface ProfilePageProps {
  profile: UserProfile;
  savedCount: number;
  galleryCount: number;
  onSaveProfile: (nextProfile: Pick<UserProfile, 'name' | 'area' | 'phone'>) => void;
  onOpenSavedInMyAds: () => void;
  onOpenPersonalGallery: () => void;
  onOpenSafetyModal: () => void;
  onOpenSettingsModal: () => void;
  onOpenFeedbackModal: () => void;
  onLogout: () => void;
}

export function ProfilePage({
  profile,
  savedCount,
  galleryCount,
  onSaveProfile,
  onOpenSavedInMyAds,
  onOpenPersonalGallery,
  onOpenSafetyModal,
  onOpenSettingsModal,
  onOpenFeedbackModal,
  onLogout,
}: ProfilePageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftArea, setDraftArea] = useState(profile.area);
  const [draftPhone, setDraftPhone] = useState(
    profile.phone === 'Not added yet' ? '' : profile.phone
  );
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  useEffect(() => {
    setDraftName(profile.name);
    setDraftArea(profile.area);
    setDraftPhone(profile.phone === 'Not added yet' ? '' : profile.phone);
    setPhoneError(null);
    setNameError(null);
  }, [profile]);

  const handleStartEdit = () => {
    setDraftName(profile.name);
    setDraftArea(profile.area);
    setDraftPhone(profile.phone === 'Not added yet' ? '' : profile.phone);
    setPhoneError(null);
    setNameError(null);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setDraftName(profile.name);
    setDraftArea(profile.area);
    setDraftPhone(profile.phone === 'Not added yet' ? '' : profile.phone);
    setPhoneError(null);
    setNameError(null);
    setIsEditing(false);
  };

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim();
    const cleanArea = draftArea.trim() || 'Lahore';
    const rawPhone = draftPhone.trim();

    if (!cleanName) {
      setNameError('Please enter a display name.');
      return;
    }

    if (rawPhone) {
      const digits = rawPhone.replace(/\D/g, '');
      if (digits.length < 10) {
        setPhoneError(
          'Enter at least 10 digits for a valid WhatsApp number (e.g., 0300 1234567).'
        );
        return;
      }
    }

    onSaveProfile({
      name: cleanName,
      area: cleanArea,
      phone: rawPhone || 'Not added yet',
    });
    setIsEditing(false);
    setPhoneError(null);
    setNameError(null);
  };

  const initials = getInitials(profile.name);

  return (
    <section
      aria-label="My Account Profile"
      className="mx-auto w-full max-w-xl px-4 pb-24 pt-5 sm:px-6 md:pb-10"
    >
      {/* Editable Profile Header Card */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-[#334155] dark:bg-[#1E293B] sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-50 text-lg font-extrabold text-[#2563EB] ring-1 ring-blue-100 dark:bg-blue-950/60 dark:text-blue-400 dark:ring-blue-500/30"
              aria-hidden="true"
            >
              {initials}
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                {profile.name}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                  {profile.area}
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Phone className="h-3.5 w-3.5 text-[#64748B] dark:text-slate-400" />
                  {profile.phone}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]">
                {profile.memberSince}
              </p>
              <p className="mt-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                Local prototype profile — saved on this device.
              </p>
            </div>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-slate-300 hover:bg-slate-100 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-700 whitespace-nowrap"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Profile
            </button>
          )}
        </div>

        {/* Inline Edit Profile Form (draft-safe with clean Cancel) */}
        {isEditing && (
          <form
            onSubmit={handleProfileSubmit}
            className="mt-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#334155] dark:bg-[#0F172A]"
            noValidate
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Edit Profile Details
              </h2>
              <button
                type="button"
                onClick={handleCancelEdit}
                aria-label="Cancel profile editing"
                title="Cancel"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#64748B] hover:bg-slate-200/70 hover:text-[#0F172A] dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-name-input"
                  className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  Name
                </label>
                <input
                  id="profile-name-input"
                  type="text"
                  value={draftName}
                  onChange={(e) => {
                    setDraftName(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  placeholder="Enter your name"
                  className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:placeholder:text-slate-400"
                />
                {nameError && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-red-400">
                    {nameError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profile-area-input"
                  className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  Area / Neighborhood
                </label>
                <input
                  id="profile-area-input"
                  type="text"
                  value={draftArea}
                  onChange={(e) => setDraftArea(e.target.value)}
                  placeholder="e.g., Gulberg III, Lahore"
                  className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:placeholder:text-slate-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="profile-phone-input"
                  className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  WhatsApp Number
                </label>
                <input
                  id="profile-phone-input"
                  type="tel"
                  value={draftPhone}
                  onChange={(e) => {
                    setDraftPhone(e.target.value);
                    if (phoneError) setPhoneError(null);
                  }}
                  placeholder="0300 1234567"
                  className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] placeholder:text-[#64748B] tabular-nums focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:placeholder:text-slate-400"
                />
                {phoneError && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-red-400">
                    {phoneError}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="h-9 rounded-xl border border-[#E2E8F0] bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white shadow-sm shadow-blue-600/15 transition-colors hover:bg-[#1D4ED8]"
              >
                Save Profile
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Menu Rows */}
      <div className="mt-4 space-y-3">
        <button
          type="button"
          onClick={onOpenSavedInMyAds}
          className="flex w-full items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-[#2563EB]/40 hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:hover:border-blue-500/40 dark:hover:bg-slate-800/80"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
              <Bookmark className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-bold text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                Saved Items ({savedCount})
              </span>
              <span className="block text-xs text-[#64748B] dark:text-[#CBD5E1]">
                Open your bookmarked listings in My Ads
              </span>
            </span>
          </span>
          <ChevronRight className="h-5 w-5 text-[#64748B] dark:text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenPersonalGallery}
          className="flex w-full items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-[#2563EB]/40 hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:hover:border-blue-500/40 dark:hover:bg-slate-800/80"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Video className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-bold text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                Personal Gallery ({galleryCount})
              </span>
              <span className="block text-xs text-[#64748B] dark:text-[#CBD5E1]">
                Handover proof videos linked to owners
              </span>
            </span>
          </span>
          <ChevronRight className="h-5 w-5 text-[#64748B] dark:text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenSettingsModal}
          className="flex w-full items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-[#2563EB]/40 hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:hover:border-blue-500/40 dark:hover:bg-slate-800/80"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#0F172A] dark:bg-[#0F172A] dark:text-[#F8FAFC]">
              <Settings className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Settings
              </span>
              <span className="block text-xs text-[#64748B] dark:text-[#CBD5E1]">
                Notifications, dark mode &amp; account deletion
              </span>
            </span>
          </span>
          <ChevronRight className="h-5 w-5 text-[#64748B] dark:text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenFeedbackModal}
          className="flex w-full items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-[#2563EB]/40 hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:hover:border-blue-500/40 dark:hover:bg-slate-800/80"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
              <MessageSquarePlus className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Feedback
              </span>
              <span className="block text-xs text-[#64748B] dark:text-[#CBD5E1]">
                Share ideas, suggestions, or report a bug
              </span>
            </span>
          </span>
          <ChevronRight className="h-5 w-5 text-[#64748B] dark:text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenSafetyModal}
          className="flex w-full items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-[#2563EB]/40 hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:hover:border-blue-500/40 dark:hover:bg-slate-800/80"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#047857] dark:bg-emerald-950/60 dark:text-emerald-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                How Rentit Works &amp; Safety
              </span>
              <span className="block text-xs text-[#64748B] dark:text-[#CBD5E1]">
                4-step rental guide, CNIC &amp; handover safety
              </span>
            </span>
          </span>
          <ChevronRight className="h-5 w-5 text-[#64748B] dark:text-slate-400" />
        </button>

        {/* Logout Row with inline 2-step confirmation */}
        {!confirmLogout ? (
          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            aria-label="Logout"
            className="flex w-full items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-red-200 hover:bg-[#FEF2F2]/60 dark:border-[#334155] dark:bg-[#1E293B] dark:hover:border-red-900/60 dark:hover:bg-red-950/30"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#B91C1C] dark:bg-red-950/50 dark:text-red-400">
                <LogOut className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-bold text-[#B91C1C] dark:text-red-400">
                  Logout
                </span>
                <span className="block text-xs text-[#64748B] dark:text-[#CBD5E1]">
                  Sign out of this session on your device
                </span>
              </span>
            </span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-[#FEF2F2] px-5 py-4 dark:border-red-900/60 dark:bg-red-950/40">
            <span className="text-sm font-semibold text-[#B91C1C] dark:text-red-300">
              Ready to log out?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                className="h-9 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="h-9 rounded-xl bg-[#B91C1C] px-3.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                Confirm Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
