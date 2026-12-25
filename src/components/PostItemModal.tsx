import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { ImagePlus, Link as LinkIcon, Trash2, Video, X } from 'lucide-react';
import {
  CONDITIONS,
  DEFAULT_PROFILE,
  ITEM_CATEGORIES,
  ItemCondition,
  RentalCategory,
  RentalListing,
  UserProfile,
  migrateLegacyCategory,
} from '../types/rental';
import { compressImageFile, sanitizeExternalUrl } from '../utils/formatters';

interface PostItemModalProps {
  isOpen: boolean;
  editingListing: RentalListing | null;
  profile: UserProfile;
  onClose: () => void;
  onSaveListing: (
    data: Omit<
      RentalListing,
      'id' | 'createdAt' | 'isAvailable' | 'ownerMemberSince' | 'ownerRating' | 'avatarTint'
    >,
    editingId?: string
  ) => void;
  onErrorToast: (msg: string) => void;
}

interface FormErrors {
  title?: string;
  dailyRate?: string;
  deposit?: string;
  area?: string;
  ownerName?: string;
  ownerPhone?: string;
  description?: string;
  imageUrl?: string;
  videoUrl?: string;
}

export function PostItemModal({
  isOpen,
  editingListing,
  profile,
  onClose,
  onSaveListing,
  onErrorToast,
}: PostItemModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<RentalCategory>('Electronics & Home Appliances');
  const [dailyRate, setDailyRate] = useState('');
  const [deposit, setDeposit] = useState('');
  const [area, setArea] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [uploadedDataUrl, setUploadedDataUrl] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [condition, setCondition] = useState<ItemCondition>('Like New');
  const [description, setDescription] = useState('');
  const [isCompressing, setIsCompressing] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingListing) {
      setTitle(editingListing.title);
      setCategory(migrateLegacyCategory(editingListing.category));
      setDailyRate(String(editingListing.dailyRate));
      setDeposit(String(editingListing.deposit));
      setArea(editingListing.area);
      setOwnerName(editingListing.ownerName);
      setOwnerPhone(editingListing.ownerPhone);
      if (editingListing.imageUrl?.startsWith('data:image/')) {
        setUploadedDataUrl(editingListing.imageUrl);
        setImageUrlInput('');
      } else {
        setUploadedDataUrl('');
        setImageUrlInput(editingListing.imageUrl || '');
      }
      setVideoUrl(editingListing.videoUrl || '');
      setCondition(editingListing.condition);
      setDescription(editingListing.description);
    } else {
      const hasCustomName =
        profile.name.trim() !== '' && profile.name !== DEFAULT_PROFILE.name;
      const hasCustomPhone =
        profile.phone.trim() !== '' && profile.phone !== DEFAULT_PROFILE.phone;
      const hasCustomArea =
        profile.area.trim() !== '' &&
        (profile.area !== DEFAULT_PROFILE.area || hasCustomName || hasCustomPhone);

      setTitle('');
      setCategory('Electronics & Home Appliances');
      setDailyRate('');
      setDeposit('');
      setArea(hasCustomArea ? profile.area : '');
      setOwnerName(hasCustomName ? profile.name : '');
      setOwnerPhone(hasCustomPhone ? profile.phone : '');
      setUploadedDataUrl('');
      setImageUrlInput('');
      setVideoUrl('');
      setCondition('Like New');
      setDescription('');
    }
    setErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [isOpen, editingListing, profile]);

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCompressing(true);
    try {
      const compressed = await compressImageFile(file);
      setUploadedDataUrl(compressed);
      setErrors((prev) => ({ ...prev, imageUrl: undefined }));
    } catch (err) {
      onErrorToast(
        err instanceof Error ? err.message : 'Unable to process this image. Please try another.'
      );
    } finally {
      setIsCompressing(false);
    }
  };

  const clearUploadedPhoto = () => {
    setUploadedDataUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validate = (): boolean => {
    const next: FormErrors = {};

    if (!title.trim()) next.title = 'Please enter an item title.';

    const parsedRate = Number(dailyRate);
    if (!dailyRate.trim() || !Number.isFinite(parsedRate) || parsedRate < 1) {
      next.dailyRate = 'Enter a daily rent price of at least Rs. 1.';
    }

    const parsedDeposit = Number(deposit);
    if (!deposit.trim() || !Number.isFinite(parsedDeposit) || parsedDeposit < 0) {
      next.deposit = 'Enter a valid refundable deposit (Rs. 0 or more).';
    }

    if (!area.trim()) next.area = 'Please enter a pickup neighborhood or area.';
    if (!ownerName.trim()) next.ownerName = 'Please enter your name.';

    const phoneDigits = ownerPhone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      next.ownerPhone = 'Enter a valid WhatsApp phone number (e.g., 0300 1234567).';
    }

    if (!description.trim()) {
      next.description = 'Add a short description so renters know what to expect.';
    }

    if (imageUrlInput.trim() && !sanitizeExternalUrl(imageUrlInput)) {
      next.imageUrl = 'Enter a valid http(s) image URL.';
    }

    if (videoUrl.trim() && !sanitizeExternalUrl(videoUrl)) {
      next.videoUrl = 'Enter a valid http(s) video URL.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const finalImageUrl =
      uploadedDataUrl || sanitizeExternalUrl(imageUrlInput) || undefined;
    const finalVideoUrl = sanitizeExternalUrl(videoUrl) || undefined;

    onSaveListing(
      {
        title: title.trim(),
        category,
        dailyRate: Math.round(Number(dailyRate)),
        deposit: Math.round(Number(deposit)),
        area: area.trim(),
        condition,
        description: description.trim(),
        brandModel: editingListing?.brandModel || `${category} Rental`,
        whatsIncluded:
          editingListing?.whatsIncluded && editingListing.whatsIncluded.length > 0
            ? editingListing.whatsIncluded
            : [title.trim(), 'Standard accessories as shown'],
        ownerName: ownerName.trim(),
        ownerPhone: ownerPhone.trim(),
        imageUrl: finalImageUrl,
        videoUrl: finalVideoUrl,
        isUserCreated: true,
        minRentalDays: editingListing?.minRentalDays ?? 1,
        pickupRequirement:
          editingListing?.pickupRequirement || 'Original CNIC verification + refundable deposit',
        pickupNote:
          editingListing?.pickupNote || 'Self-pickup or rider delivery at renter’s cost',
      },
      editingListing?.id
    );
  };

  const previewSrc = uploadedDataUrl || sanitizeExternalUrl(imageUrlInput) || null;

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] dark:bg-slate-950/75 md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-item-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-panel relative flex h-full w-full flex-col overflow-hidden bg-white shadow-2xl dark:border-[#334155] dark:bg-[#1E293B] md:h-auto md:max-h-[90vh] md:max-w-xl md:rounded-2xl md:border md:border-[#E2E8F0]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#E2E8F0] px-4 py-3.5 dark:border-[#334155] sm:px-6">
          <div>
            <h2
              id="post-item-modal-title"
              className="text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              {editingListing ? 'Edit Listing' : 'Post an Item for Rent'}
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#CBD5E1]">
              Rent what you own — saved locally right in your feed
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close post item modal"
            title="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8FAFC] text-[#0F172A] transition-colors hover:bg-slate-200/80 dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
            {/* Title */}
            <div>
              <label
                htmlFor="listing-title"
                className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                Item Title <span className="text-[#B91C1C] dark:text-red-400">*</span>
              </label>
              <input
                id="listing-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
                }}
                placeholder="e.g., Canon EOS M50 Camera + Kit Lens"
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:bg-[#0F172A]"
              />
              {errors.title && (
                <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-red-400">
                  {errors.title}
                </p>
              )}
            </div>

            {/* Category + Condition */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="listing-category"
                  className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  Category
                </label>
                <select
                  id="listing-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as RentalCategory)}
                  className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:bg-[#0F172A]"
                >
                  {ITEM_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Condition
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {CONDITIONS.map((cond) => (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => setCondition(cond)}
                      className={`h-10 rounded-xl border text-xs font-semibold transition-colors ${
                        condition === cond
                          ? 'border-[#2563EB] bg-[#2563EB] text-white'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 hover:bg-slate-100 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-slate-700'
                      }`}
                    >
                      {cond}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Price & Deposit */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="listing-rate"
                  className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  Daily Rent Price (PKR){' '}
                  <span className="text-[#B91C1C] dark:text-red-400">*</span>
                </label>
                <input
                  id="listing-rate"
                  type="number"
                  min="1"
                  step="1"
                  value={dailyRate}
                  onChange={(e) => {
                    setDailyRate(e.target.value);
                    if (errors.dailyRate) setErrors((p) => ({ ...p, dailyRate: undefined }));
                  }}
                  placeholder="e.g., 2500"
                  className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:bg-[#0F172A]"
                />
                {errors.dailyRate && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-red-400">
                    {errors.dailyRate}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="listing-deposit"
                  className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  Refundable Security Deposit (PKR){' '}
                  <span className="text-[#B91C1C] dark:text-red-400">*</span>
                </label>
                <input
                  id="listing-deposit"
                  type="number"
                  min="0"
                  step="1"
                  value={deposit}
                  onChange={(e) => {
                    setDeposit(e.target.value);
                    if (errors.deposit) setErrors((p) => ({ ...p, deposit: undefined }));
                  }}
                  placeholder="e.g., 10000"
                  className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:bg-[#0F172A]"
                />
                {errors.deposit && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-red-400">
                    {errors.deposit}
                  </p>
                )}
              </div>
            </div>

            {/* Area */}
            <div>
              <label
                htmlFor="listing-area"
                className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                Location / Area <span className="text-[#B91C1C] dark:text-red-400">*</span>
              </label>
              <input
                id="listing-area"
                type="text"
                value={area}
                onChange={(e) => {
                  setArea(e.target.value);
                  if (errors.area) setErrors((p) => ({ ...p, area: undefined }));
                }}
                placeholder="e.g., Johar Town, Lahore"
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:bg-[#0F172A]"
              />
              {errors.area && (
                <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-red-400">
                  {errors.area}
                </p>
              )}
            </div>

            {/* Owner Name & WhatsApp */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="listing-owner-name"
                  className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  Owner Name <span className="text-[#B91C1C] dark:text-red-400">*</span>
                </label>
                <input
                  id="listing-owner-name"
                  type="text"
                  value={ownerName}
                  onChange={(e) => {
                    setOwnerName(e.target.value);
                    if (errors.ownerName) setErrors((p) => ({ ...p, ownerName: undefined }));
                  }}
                  placeholder="Your full name"
                  className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:bg-[#0F172A]"
                />
                {errors.ownerName && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-red-400">
                    {errors.ownerName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="listing-owner-phone"
                  className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  WhatsApp Number <span className="text-[#B91C1C] dark:text-red-400">*</span>
                </label>
                <input
                  id="listing-owner-phone"
                  type="tel"
                  value={ownerPhone}
                  onChange={(e) => {
                    setOwnerPhone(e.target.value);
                    if (errors.ownerPhone) setErrors((p) => ({ ...p, ownerPhone: undefined }));
                  }}
                  placeholder="0300 1234567"
                  className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:bg-[#0F172A]"
                />
                {errors.ownerPhone && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-red-400">
                    {errors.ownerPhone}
                  </p>
                )}
              </div>
            </div>

            {/* Photo Upload + Optional Image URL */}
            <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-[#334155] dark:bg-[#0F172A]">
              <span className="block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Item Photo (Optional — upload or paste URL)
              </span>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="listing-photo-upload"
                />
                <label
                  htmlFor="listing-photo-upload"
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-blue-400 dark:hover:text-blue-400"
                >
                  <ImagePlus className="h-4 w-4" />
                  {isCompressing ? 'Compressing...' : 'Upload Photo'}
                </label>

                {uploadedDataUrl && (
                  <button
                    type="button"
                    onClick={clearUploadedPhoto}
                    className="inline-flex h-9 items-center gap-1 rounded-xl px-2.5 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] dark:text-red-400 dark:hover:bg-red-950/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove Upload
                  </button>
                )}

                <span className="text-[11px] text-[#64748B] dark:text-[#CBD5E1]">
                  Auto-resized for fast local storage
                </span>
              </div>

              {previewSrc && (
                <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-[#334155] dark:bg-[#1E293B]">
                  <img
                    src={previewSrc}
                    alt="Listing preview"
                    className="aspect-[4/3] max-h-44 w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}

              <div className="relative">
                <LinkIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B] dark:text-slate-400" />
                <input
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => {
                    setImageUrlInput(e.target.value);
                    if (errors.imageUrl) setErrors((p) => ({ ...p, imageUrl: undefined }));
                  }}
                  placeholder="Or paste an image URL (https://...)"
                  className="h-9 w-full rounded-xl border border-[#E2E8F0] bg-white pl-9 pr-3 text-xs text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:placeholder:text-slate-400"
                />
              </div>
              {errors.imageUrl && (
                <p className="text-xs font-medium text-[#B91C1C] dark:text-red-400">
                  {errors.imageUrl}
                </p>
              )}
            </div>

            {/* Optional Video URL */}
            <div>
              <label
                htmlFor="listing-video-url"
                className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                <Video className="h-3.5 w-3.5 text-[#64748B] dark:text-slate-400" />
                Video Link (Optional)
              </label>
              <input
                id="listing-video-url"
                type="url"
                value={videoUrl}
                onChange={(e) => {
                  setVideoUrl(e.target.value);
                  if (errors.videoUrl) setErrors((p) => ({ ...p, videoUrl: undefined }));
                }}
                placeholder="https://youtube.com/... or Google Drive clip"
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:bg-[#0F172A]"
              />
              {errors.videoUrl && (
                <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-red-400">
                  {errors.videoUrl}
                </p>
              )}
            </div>

            {/* Short Description */}
            <div>
              <label
                htmlFor="listing-description"
                className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                Short Description <span className="text-[#B91C1C] dark:text-red-400">*</span>
              </label>
              <textarea
                id="listing-description"
                rows={3}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description)
                    setErrors((p) => ({ ...p, description: undefined }));
                }}
                placeholder="Share condition details, what's included, and any pickup notes..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:bg-[#0F172A]"
              />
              {errors.description && (
                <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-red-400">
                  {errors.description}
                </p>
              )}
            </div>
          </div>

          {/* Footer CTA */}
          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#E2E8F0] bg-white px-4 py-3 dark:border-[#334155] dark:bg-[#1E293B] sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-xl border border-[#E2E8F0] bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCompressing}
              className="h-10 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {editingListing ? 'Save Changes' : 'Publish Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
