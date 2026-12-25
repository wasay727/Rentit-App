import { ChangeEvent, FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  ChevronDown,
  FileVideo,
  Info,
  Trash2,
  Upload,
  UserCheck,
  Video,
  X,
} from 'lucide-react';
import { GalleryEntry, KnownOwner } from '../types/rental';
import { formatShortDate } from '../utils/formatters';

interface PersonalGalleryModalProps {
  isOpen: boolean;
  entries: GalleryEntry[];
  sessionVideoUrls: Record<string, string>;
  knownOwners: KnownOwner[];
  onClose: () => void;
  onAddEntry: (entry: GalleryEntry, previewBlobUrl: string) => void;
  onRelinkVideo: (entryId: string, newBlobUrl: string, fileName: string) => void;
  onDeleteEntry: (entryId: string) => void;
  onErrorToast: (msg: string) => void;
}

export function PersonalGalleryModal({
  isOpen,
  entries,
  sessionVideoUrls,
  knownOwners,
  onClose,
  onAddEntry,
  onRelinkVideo,
  onDeleteEntry,
  onErrorToast,
}: PersonalGalleryModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [draftPreviewUrl, setDraftPreviewUrl] = useState<string | null>(null);
  const [selectedOwnerId, setSelectedOwnerId] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [itemTitle, setItemTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [videoError, setVideoError] = useState<string | null>(null);
  const [ownerError, setOwnerError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const relinkInputRef = useRef<HTMLInputElement>(null);
  const relinkTargetIdRef = useRef<string | null>(null);
  const draftPreviewUrlRef = useRef<string | null>(null);

  // Keep ref in sync so cleanup always revokes the active unsaved preview blob URL
  useEffect(() => {
    draftPreviewUrlRef.current = draftPreviewUrl;
  }, [draftPreviewUrl]);

  const clearDraft = useCallback(() => {
    if (draftPreviewUrlRef.current) {
      URL.revokeObjectURL(draftPreviewUrlRef.current);
      draftPreviewUrlRef.current = null;
    }
    setDraftPreviewUrl(null);
    setSelectedFile(null);
    setSelectedOwnerId('');
    setOwnerName('');
    setItemTitle('');
    setNotes('');
    setVideoError(null);
    setOwnerError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const handleClose = useCallback(() => {
    clearDraft();
    setConfirmDeleteId(null);
    onClose();
  }, [clearDraft, onClose]);

  // Body scroll lock & Escape close handler
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleClose]);

  // Cleanup any unsaved draft blob URL when modal closes externally or unmounts
  useEffect(() => {
    if (!isOpen && draftPreviewUrlRef.current) {
      URL.revokeObjectURL(draftPreviewUrlRef.current);
      draftPreviewUrlRef.current = null;
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (draftPreviewUrlRef.current) {
        URL.revokeObjectURL(draftPreviewUrlRef.current);
        draftPreviewUrlRef.current = null;
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleVideoFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type || !file.type.startsWith('video/')) {
      setVideoError('Please select a valid video file.');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    if (draftPreviewUrlRef.current) {
      URL.revokeObjectURL(draftPreviewUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    draftPreviewUrlRef.current = nextUrl;
    setDraftPreviewUrl(nextUrl);
    setSelectedFile(file);
    setVideoError(null);
  };

  const handleRemoveDraftVideo = () => {
    if (draftPreviewUrlRef.current) {
      URL.revokeObjectURL(draftPreviewUrlRef.current);
      draftPreviewUrlRef.current = null;
    }
    setDraftPreviewUrl(null);
    setSelectedFile(null);
    setVideoError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handlePickKnownOwner = (ownerId: string) => {
    setSelectedOwnerId(ownerId);
    if (!ownerId) {
      return;
    }
    const found = knownOwners.find((o) => o.id === ownerId);
    if (found) {
      setOwnerName(found.name);
      if (ownerError) setOwnerError(null);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    let valid = true;

    if (!selectedFile || !draftPreviewUrl) {
      setVideoError('Please select a valid video file.');
      valid = false;
    }

    const cleanOwner = ownerName.trim();
    if (!cleanOwner) {
      setOwnerError('Please select or enter the owner’s Rentit profile name.');
      valid = false;
    }

    if (!valid || !selectedFile || !draftPreviewUrl) return;

    const entry: GalleryEntry = {
      id: `gal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ownerName: cleanOwner,
      ownerId: selectedOwnerId || `custom-${cleanOwner.toLowerCase().replace(/\s+/g, '-')}`,
      itemTitle: itemTitle.trim() || selectedFile.name,
      notes: notes.trim(),
      fileName: selectedFile.name,
      createdAt: Date.now(),
    };

    // Transfer ownership of draftPreviewUrl to App session state (do NOT revoke it here)
    const transferredUrl = draftPreviewUrl;
    draftPreviewUrlRef.current = null;
    setDraftPreviewUrl(null);
    setSelectedFile(null);
    setSelectedOwnerId('');
    setOwnerName('');
    setItemTitle('');
    setNotes('');
    setVideoError(null);
    setOwnerError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    onAddEntry(entry, transferredUrl);
  };

  const handleTriggerRelink = (entryId: string) => {
    relinkTargetIdRef.current = entryId;
    relinkInputRef.current?.click();
  };

  const handleRelinkFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = relinkTargetIdRef.current;
    if (relinkInputRef.current) {
      relinkInputRef.current.value = '';
    }
    if (!file || !targetId) return;

    if (!file.type || !file.type.startsWith('video/')) {
      onErrorToast('Please select a valid video file.');
      return;
    }

    const newUrl = URL.createObjectURL(file);
    onRelinkVideo(targetId, newUrl, file.name);
    relinkTargetIdRef.current = null;
  };

  const formatTimestamp = (ts: number) => {
    const datePart = formatShortDate(ts);
    const timePart = new Date(ts).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    return `${datePart} · ${timePart}`;
  };

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] dark:bg-slate-950/75 md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="personal-gallery-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="animate-modal-panel relative flex h-full w-full flex-col overflow-hidden bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B] md:h-auto md:max-h-[90vh] md:max-w-2xl md:rounded-2xl md:border md:border-[#E2E8F0]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#E2E8F0] px-5 py-4 dark:border-[#334155] sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
              <Video className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="personal-gallery-title"
                className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]"
              >
                Personal Gallery
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#CBD5E1]">
                Handover proof videos linked to the owner’s Rentit profile
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Personal Gallery"
            title="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F172A] transition-colors hover:bg-slate-200/80 dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Hidden file input for re-linking previous-session videos */}
        <input
          ref={relinkInputRef}
          type="file"
          accept="video/*"
          onChange={handleRelinkFileChange}
          className="hidden"
          aria-hidden="true"
        />

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 pb-10 sm:px-6">
          {/* Upload Handover Video Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#334155] dark:bg-[#0F172A] sm:p-5"
            noValidate
          >
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                <Upload className="h-3.5 w-3.5" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Upload Handover Proof Video
                </h3>
                <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                  Record the item’s condition at the meeting point, mention any existing scratches or defects, and link the owner’s Rentit profile.
                </p>
              </div>
            </div>

            {/* Video Picker & Instant Preview */}
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Handover Video <span className="text-[#B91C1C] dark:text-red-400">*</span>
              </span>

              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  ref={fileInputRef}
                  id="gallery-video-picker"
                  type="file"
                  accept="video/*"
                  onChange={handleVideoFileChange}
                  className="hidden"
                />
                <label
                  htmlFor="gallery-video-picker"
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-blue-400 dark:hover:text-blue-400"
                >
                  <FileVideo className="h-4 w-4 text-[#2563EB] dark:text-blue-400" />
                  {selectedFile ? 'Replace Video' : 'Select Video File'}
                </label>

                {selectedFile && (
                  <>
                    <span className="max-w-[200px] truncate text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]">
                      {selectedFile.name}
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveDraftVideo}
                      className="text-xs font-semibold text-[#B91C1C] hover:underline dark:text-red-400"
                    >
                      Remove
                    </button>
                  </>
                )}
              </div>

              {videoError && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#B91C1C] dark:text-red-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {videoError}
                </p>
              )}

              {draftPreviewUrl && (
                <div className="mt-3 overflow-hidden rounded-xl border border-[#E2E8F0] bg-black dark:border-[#334155]">
                  <video
                    src={draftPreviewUrl}
                    controls
                    playsInline
                    className="max-h-56 w-full object-contain"
                  />
                </div>
              )}
            </div>

            {/* Owner's Rentit Profile */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="gallery-owner-select"
                  className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  Select Known Owner (Optional)
                </label>
                <div className="relative">
                  <select
                    id="gallery-owner-select"
                    value={selectedOwnerId}
                    onChange={(e) => handlePickKnownOwner(e.target.value)}
                    className="h-10 w-full appearance-none rounded-xl border border-[#E2E8F0] bg-white pl-3 pr-8 text-xs font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                  >
                    <option value="">Choose from listing owners...</option>
                    {knownOwners.map((owner) => (
                      <option key={owner.id} value={owner.id}>
                        {owner.name}
                        {owner.area ? ` (${owner.area})` : ''}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B] dark:text-slate-400"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="gallery-owner-name"
                  className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  Owner’s Rentit Profile <span className="text-[#B91C1C] dark:text-red-400">*</span>
                </label>
                <input
                  id="gallery-owner-name"
                  type="text"
                  value={ownerName}
                  onChange={(e) => {
                    setOwnerName(e.target.value);
                    if (selectedOwnerId) setSelectedOwnerId('');
                    if (ownerError) setOwnerError(null);
                  }}
                  placeholder="Owner name or @handle"
                  className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:placeholder:text-slate-400"
                />
                {ownerError && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-red-400">
                    {ownerError}
                  </p>
                )}
              </div>
            </div>

            {/* Optional Item Title */}
            <div>
              <label
                htmlFor="gallery-item-title"
                className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                Item Title (Optional)
              </label>
              <input
                id="gallery-item-title"
                type="text"
                value={itemTitle}
                onChange={(e) => setItemTitle(e.target.value)}
                placeholder="e.g., Sony A7 III Camera Body + 50mm Lens"
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:placeholder:text-slate-400"
              />
            </div>

            {/* Optional Condition Notes */}
            <div>
              <label
                htmlFor="gallery-notes"
                className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                Condition / Defect Notes (Optional)
              </label>
              <textarea
                id="gallery-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Note any existing scratches, scuffs, or missing accessories mentioned in the video..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-white p-3 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:placeholder:text-slate-400"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-[#64748B] dark:text-[#CBD5E1]">
                <Info className="h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-blue-400" />
                Metadata saves locally; video plays in-session to protect storage quota.
              </p>
              <button
                type="submit"
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#1D4ED8]"
              >
                Save to Personal Gallery
              </button>
            </div>
          </form>

          {/* Saved Gallery List */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Saved Handover Videos{' '}
                <span className="font-semibold text-[#64748B] tabular-nums dark:text-[#CBD5E1]">
                  ({entries.length})
                </span>
              </h3>
            </div>

            {entries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC]/60 px-6 py-10 text-center dark:border-[#334155] dark:bg-[#0F172A]/60">
                <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white text-[#2563EB] dark:border-[#334155] dark:bg-[#1E293B] dark:text-blue-400">
                  <Video className="h-5 w-5" />
                </div>
                <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  No handover videos yet
                </p>
                <p className="mx-auto mt-1 max-w-xs text-xs text-[#64748B] dark:text-[#CBD5E1]">
                  Upload a quick condition video at pickup to protect both you and the owner when returning the item.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {entries.map((entry) => {
                  const sessionUrl = sessionVideoUrls[entry.id];
                  const isConfirming = confirmDeleteId === entry.id;

                  return (
                    <article
                      key={entry.id}
                      className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-[#334155] dark:bg-[#0F172A]"
                    >
                      {sessionUrl ? (
                        <div className="bg-black">
                          <video
                            src={sessionUrl}
                            controls
                            playsInline
                            className="max-h-60 w-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3.5 dark:border-[#334155] dark:bg-[#1E293B]">
                          <div className="flex min-w-0 items-start gap-2.5">
                            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200/70 text-[#64748B] dark:bg-slate-800 dark:text-slate-300">
                              <FileVideo className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                                {entry.fileName}
                              </p>
                              <p className="mt-0.5 text-[11px] leading-snug text-[#64748B] dark:text-[#CBD5E1]">
                                Saved from a previous session — re-select the video file to play it again here.
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleTriggerRelink(entry.id)}
                            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-[11px] font-semibold text-[#2563EB] transition-colors hover:bg-blue-50 dark:border-[#334155] dark:bg-[#0F172A] dark:text-blue-400 dark:hover:bg-blue-950/50"
                          >
                            <Upload className="h-3 w-3" />
                            Re-select Video
                          </button>
                        </div>
                      )}

                      <div className="p-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className="truncate text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                              {entry.itemTitle}
                            </h4>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1 rounded-full border border-blue-200/70 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB] dark:border-blue-800/60 dark:bg-blue-950/60 dark:text-blue-300">
                                <UserCheck className="h-3 w-3" />
                                Owner: {entry.ownerName}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B] tabular-nums dark:text-slate-400">
                                <CalendarDays className="h-3 w-3" />
                                {formatTimestamp(entry.createdAt)}
                              </span>
                            </div>
                          </div>

                          {!isConfirming ? (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(entry.id)}
                              aria-label={`Delete handover video ${entry.itemTitle}`}
                              title="Delete"
                              className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#64748B] transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C] dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          ) : (
                            <div className="flex items-center gap-1.5 rounded-lg bg-[#FEF2F2] px-2.5 py-1 dark:bg-red-950/50">
                              <span className="text-[11px] font-semibold text-[#B91C1C] dark:text-red-300">
                                Delete?
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteEntry(entry.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="rounded-md bg-[#B91C1C] px-2 py-0.5 text-[11px] font-semibold text-white hover:opacity-90"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-[11px] font-semibold text-slate-600 hover:text-[#0F172A] dark:text-[#CBD5E1] dark:hover:text-white"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>

                        {entry.notes && (
                          <p className="mt-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs leading-relaxed text-slate-700 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]">
                            {entry.notes}
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
