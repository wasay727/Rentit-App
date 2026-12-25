import { useEffect, useState } from 'react';
import {
  Armchair,
  Baby,
  Bike,
  BookOpen,
  Car,
  CheckCircle2,
  Cpu,
  Home,
  Laptop,
  Shirt,
  Smartphone,
} from 'lucide-react';
import { ArtworkKey, GallerySlide, RentalCategory, RentalListing } from '../types/rental';

export function getCategoryIcon(category: RentalCategory) {
  switch (category) {
    case 'Mobiles':
      return Smartphone;
    case 'Vehicles':
      return Car;
    case 'Property to Rent':
      return Home;
    case 'Bikes':
      return Bike;
    case 'Furniture & Home Decor':
      return Armchair;
    case 'Fashion & Beauty':
      return Shirt;
    case 'Books, Sports & Hobbies':
      return BookOpen;
    case 'Kids':
      return Baby;
    case 'Electronics & Home Appliances':
    default:
      return Laptop;
  }
}

function getCategoryGradient(category: RentalCategory): string {
  switch (category) {
    case 'Mobiles':
      return 'from-slate-100 via-sky-50/70 to-slate-200/70';
    case 'Vehicles':
      return 'from-slate-100 via-indigo-50/70 to-slate-200/70';
    case 'Property to Rent':
      return 'from-slate-100 via-emerald-50/60 to-slate-200/70';
    case 'Bikes':
      return 'from-slate-100 via-teal-50/60 to-slate-200/70';
    case 'Furniture & Home Decor':
      return 'from-slate-100 via-amber-50/60 to-slate-200/70';
    case 'Fashion & Beauty':
      return 'from-slate-100 via-rose-50/60 to-slate-200/70';
    case 'Books, Sports & Hobbies':
      return 'from-slate-100 via-emerald-50/60 to-slate-200/70';
    case 'Kids':
      return 'from-slate-100 via-violet-50/60 to-slate-200/70';
    case 'Electronics & Home Appliances':
    default:
      return 'from-slate-100 via-blue-50/60 to-slate-200/80';
  }
}

function JblSpeakerArtwork() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#F1F5F9] via-[#E2E8F0] to-[#CBD5E1]">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-slate-300/60 to-transparent" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/10 blur-3xl" />

      <svg
        viewBox="0 0 400 300"
        className="relative h-full w-full max-w-[380px] drop-shadow-[0_24px_30px_rgba(15,23,42,0.22)]"
        role="img"
        aria-label="JBL PartyBox 310 portable Bluetooth speaker illustration"
      >
        <defs>
          <linearGradient id="jblBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="45%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
          <linearGradient id="jblRing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient id="floorShadow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(15,23,42,0)" />
            <stop offset="50%" stopColor="rgba(15,23,42,0.28)" />
            <stop offset="100%" stopColor="rgba(15,23,42,0)" />
          </linearGradient>
        </defs>

        <ellipse cx="200" cy="264" rx="108" ry="12" fill="url(#floorShadow)" />

        {/* Telescopic handle */}
        <rect x="172" y="22" width="56" height="8" rx="4" fill="#334155" />
        <rect x="178" y="28" width="6" height="24" rx="2" fill="#475569" />
        <rect x="216" y="28" width="6" height="24" rx="2" fill="#475569" />

        {/* Wheels */}
        <circle cx="146" cy="252" r="12" fill="#0F172A" />
        <circle cx="146" cy="252" r="5" fill="#475569" />
        <circle cx="254" cy="252" r="12" fill="#0F172A" />
        <circle cx="254" cy="252" r="5" fill="#475569" />

        {/* Main cabinet */}
        <rect x="132" y="46" width="136" height="208" rx="22" fill="url(#jblBody)" />
        <rect
          x="138"
          y="52"
          width="124"
          height="196"
          rx="18"
          fill="#0B1120"
          stroke="#334155"
          strokeWidth="1.5"
        />

        {/* Top control strip */}
        <rect x="164" y="56" width="72" height="8" rx="4" fill="#1E293B" />
        <circle cx="176" cy="60" r="2" fill="#60A5FA" />
        <circle cx="188" cy="60" r="2" fill="#94A3B8" />
        <circle cx="200" cy="60" r="2" fill="#94A3B8" />
        <circle cx="212" cy="60" r="2" fill="#94A3B8" />
        <circle cx="224" cy="60" r="2" fill="#60A5FA" />

        {/* Top woofer with glowing ring */}
        <circle cx="200" cy="112" r="40" fill="none" stroke="url(#jblRing)" strokeWidth="4.5" opacity="0.95" />
        <circle cx="200" cy="112" r="34" fill="#111827" stroke="#1E293B" strokeWidth="2" />
        <circle cx="200" cy="112" r="21" fill="#1E293B" />
        <circle cx="200" cy="112" r="10" fill="#020617" stroke="#334155" strokeWidth="1" />

        {/* Center accent bar */}
        <rect x="184" y="156" width="32" height="10" rx="3" fill="#2563EB" />
        <text
          x="200"
          y="163.5"
          textAnchor="middle"
          fontSize="7"
          fontWeight="800"
          fill="#FFFFFF"
          letterSpacing="0.8"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          JBL
        </text>

        {/* Bottom woofer with glowing ring */}
        <circle cx="200" cy="206" r="40" fill="none" stroke="url(#jblRing)" strokeWidth="4.5" opacity="0.95" />
        <circle cx="200" cy="206" r="34" fill="#111827" stroke="#1E293B" strokeWidth="2" />
        <circle cx="200" cy="206" r="21" fill="#1E293B" />
        <circle cx="200" cy="206" r="10" fill="#020617" stroke="#334155" strokeWidth="1" />

        {/* Subtle microphone side silhouette */}
        <rect x="292" y="176" width="12" height="72" rx="6" fill="#1E293B" />
        <ellipse cx="298" cy="168" rx="12" ry="14" fill="#334155" stroke="#475569" strokeWidth="1.5" />
        <line x1="286" y1="168" x2="310" y2="168" stroke="#0F172A" strokeWidth="1.5" />
        <rect x="294" y="198" width="8" height="12" rx="2" fill="#2563EB" />
      </svg>

      <span className="absolute bottom-3 left-3 rounded-lg bg-white/85 px-2.5 py-1 text-[11px] font-medium text-slate-700 backdrop-blur-sm">
        240W · 18h Battery · Free Mic
      </span>
    </div>
  );
}

function IpadProArtwork() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#E2E8F0]">
      <div className="pointer-events-none absolute right-10 top-6 h-44 w-44 rounded-full bg-blue-400/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 inset-x-0 h-1/3 bg-gradient-to-t from-slate-200/70 to-transparent" />

      <svg
        viewBox="0 0 400 300"
        className="relative h-full w-full max-w-[390px] drop-shadow-[0_22px_28px_rgba(15,23,42,0.16)]"
        role="img"
        aria-label="iPad Pro 12.9 inch with Apple Pencil illustration"
      >
        <defs>
          <linearGradient id="ipadScreen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="35%" stopColor="#1E3A8A" />
            <stop offset="72%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#93C5FD" />
          </linearGradient>
          <linearGradient id="ipadWave" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#0F172A" stopOpacity="0.85" />
            <stop offset="60%" stopColor="#1D4ED8" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#DBEAFE" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* Soft surface shadow */}
        <ellipse cx="195" cy="242" rx="142" ry="11" fill="rgba(15,23,42,0.14)" />

        {/* Folio stand backing */}
        <polygon points="88,228 118,86 286,86 308,228" fill="#334155" />

        {/* Tablet aluminum chassis */}
        <rect
          x="64"
          y="60"
          width="256"
          height="174"
          rx="14"
          fill="#0F172A"
          stroke="#64748B"
          strokeWidth="2.5"
        />

        {/* Display panel */}
        <rect x="74" y="70" width="236" height="154" rx="8" fill="url(#ipadScreen)" />

        {/* Subtle abstract XDR display shapes */}
        <path
          d="M74,174 C128,118 206,204 310,126 L310,224 L74,224 Z"
          fill="url(#ipadWave)"
        />
        <circle cx="256" cy="112" r="24" fill="#DBEAFE" opacity="0.24" />
        <circle cx="136" cy="118" r="16" fill="#60A5FA" opacity="0.28" />

        {/* Subtle minimal canvas sketch UI hint */}
        <rect x="92" y="88" width="46" height="5" rx="2.5" fill="rgba(255,255,255,0.45)" />
        <rect x="92" y="99" width="28" height="3.5" rx="1.75" fill="rgba(255,255,255,0.28)" />

        {/* Front camera dot */}
        <circle cx="192" cy="65" r="1.5" fill="#475569" />

        {/* Apple Pencil resting cleanly beside tablet */}
        <g transform="translate(88, 252) rotate(-2)">
          <rect x="0" y="0" width="186" height="10" rx="5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <polygon points="186,0 202,5 186,10" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="0.7" />
          <polygon points="197,3.4 202,5 197,6.6" fill="#94A3B8" />
          <line x1="20" y1="3" x2="176" y2="3" stroke="#E2E8F0" strokeWidth="1" />
        </g>
      </svg>

      <span className="absolute bottom-3 left-3 rounded-lg bg-white/85 px-2.5 py-1 text-[11px] font-medium text-slate-700 backdrop-blur-sm">
        M2 · 256GB · Pencil Included
      </span>
    </div>
  );
}

export function StudioArtwork({ artworkKey }: { artworkKey: ArtworkKey }) {
  if (artworkKey === 'jbl-speaker') {
    return <JblSpeakerArtwork />;
  }
  return <IpadProArtwork />;
}

export function FallbackPlaceholder({
  category,
  title,
  compact = false,
}: {
  category: RentalCategory;
  title: string;
  compact?: boolean;
}) {
  const Icon = getCategoryIcon(category);
  const gradient = getCategoryGradient(category);

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${gradient} p-5 text-center dark:from-slate-800 dark:via-slate-800/90 dark:to-slate-900`}
    >
      <div
        className={`mb-2.5 flex items-center justify-center rounded-2xl border border-white/80 bg-white/75 text-slate-700 shadow-sm dark:border-slate-600 dark:bg-slate-900/80 dark:text-slate-200 ${
          compact ? 'h-9 w-9' : 'h-14 w-14'
        }`}
      >
        <Icon className={compact ? 'h-4 w-4' : 'h-7 w-7'} strokeWidth={1.75} />
      </div>
      {!compact && (
        <>
          <p className="max-w-[260px] text-sm font-semibold leading-snug text-slate-900 dark:text-[#F8FAFC]">
            {title}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#CBD5E1]">{category}</p>
        </>
      )}
    </div>
  );
}

export function ItemMedia({
  listing,
  slide,
  compact = false,
  className = '',
}: {
  listing: RentalListing;
  slide?: GallerySlide;
  compact?: boolean;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  const activeSrc = slide?.type === 'image' ? slide.src : listing.imageUrl;

  useEffect(() => {
    setImgError(false);
  }, [activeSrc]);

  if (slide?.type === 'kit-summary') {
    return (
      <div
        className={`flex h-full w-full flex-col justify-center bg-gradient-to-br from-[#F8FAFC] to-[#EFF6FF] p-5 dark:from-[#0F172A] dark:to-[#1E293B] sm:p-7 ${className}`}
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          What’s Included
        </p>
        <h4 className="mt-1 text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
          {listing.title}
        </h4>
        <ul className="mt-3.5 grid gap-2 sm:grid-cols-2">
          {listing.whatsIncluded.map((entry, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
            >
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{entry}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (slide?.type === 'spec-sheet') {
    return (
      <div
        className={`flex h-full w-full flex-col justify-center bg-gradient-to-br from-[#0F172A] to-[#1E293B] p-6 sm:p-8 text-white ${className}`}
      >
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400">
          <Cpu className="h-5 w-5" />
        </div>
        <p className="text-xs font-medium text-blue-300">{listing.category}</p>
        <h4 className="mt-1 text-lg font-bold tracking-tight">{listing.brandModel}</h4>
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs">
          <div>
            <p className="text-slate-400">Condition</p>
            <p className="mt-0.5 font-semibold text-white">{listing.condition}</p>
          </div>
          <div>
            <p className="text-slate-400">Pickup Area</p>
            <p className="mt-0.5 font-semibold text-white">{listing.area}</p>
          </div>
          <div>
            <p className="text-slate-400">Minimum Rental</p>
            <p className="mt-0.5 font-semibold text-white tabular-nums">
              {listing.minRentalDays ?? 1} {(listing.minRentalDays ?? 1) === 1 ? 'day' : 'days'}
            </p>
          </div>
          <div>
            <p className="text-slate-400">Owner Rating</p>
            <p className="mt-0.5 font-semibold text-white tabular-nums">
              {listing.ownerRating.toFixed(1)} / 5.0
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (slide?.type === 'artwork') {
    return (
      <div className={`h-full w-full ${className}`}>
        <StudioArtwork artworkKey={slide.artworkKey} />
      </div>
    );
  }

  if (activeSrc && !imgError) {
    return (
      <img
        src={activeSrc}
        alt={listing.title}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`h-full w-full object-cover ${className}`}
        loading="lazy"
      />
    );
  }

  if (listing.artworkKey) {
    return (
      <div className={`h-full w-full ${className}`}>
        <StudioArtwork artworkKey={listing.artworkKey} />
      </div>
    );
  }

  return (
    <FallbackPlaceholder
      category={listing.category}
      title={listing.title}
      compact={compact}
    />
  );
}
