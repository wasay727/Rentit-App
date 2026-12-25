export function formatPKR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `Rs. ${safeAmount.toLocaleString('en-PK')}`;
}

export function formatWhatsAppNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `92${digits.slice(1)}`;
  }
  if (digits.startsWith('92')) {
    return digits;
  }
  return digits;
}

export function formatTelHref(rawPhone: string): string {
  const cleaned = rawPhone.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'RT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getRelativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays === 1) return '1d ago';
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString('en-PK', {
    month: 'short',
    day: 'numeric',
  });
}

function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayDateValue(): string {
  return toDateInputValue(new Date());
}

export function getDefaultRentalDates(): { startDate: string; endDate: string } {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextDay = new Date();
  nextDay.setDate(nextDay.getDate() + 2);
  return {
    startDate: toDateInputValue(tomorrow),
    endDate: toDateInputValue(nextDay),
  };
}

export function addDaysToDateValue(dateValue: string, days: number): string {
  const [y, m, d] = dateValue.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, (d || 1) + days);
  return toDateInputValue(date);
}

export function calculateRentalDays(startDate: string, endDate: string): number {
  if (!startDate || !endDate) return 1;
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = endDate.split('-').map(Number);
  const start = new Date(sy, (sm || 1) - 1, sd || 1);
  const end = new Date(ey, (em || 1) - 1, ed || 1);
  const diffDays = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays);
}

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatShortDate(input: string | number | undefined): string {
  if (!input && input !== 0) return '';
  let dayNum: number;
  let monthIdx: number;
  let yearFull: number;

  if (typeof input === 'string') {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(input.trim());
    if (match) {
      yearFull = Number(match[1]);
      monthIdx = Number(match[2]) - 1;
      dayNum = Number(match[3]);
    } else {
      const parsed = new Date(input);
      if (Number.isNaN(parsed.getTime())) return '';
      dayNum = parsed.getDate();
      monthIdx = parsed.getMonth();
      yearFull = parsed.getFullYear();
    }
  } else {
    const parsed = new Date(input);
    if (Number.isNaN(parsed.getTime())) return '';
    dayNum = parsed.getDate();
    monthIdx = parsed.getMonth();
    yearFull = parsed.getFullYear();
  }

  const dd = String(dayNum).padStart(2, '0');
  const mmm = SHORT_MONTHS[monthIdx] ?? 'Jan';
  const yy = String(yearFull).slice(-2);
  return `${dd} ${mmm} ${yy}`;
}

export function formatReadableDate(dateValue: string): string {
  return formatShortDate(dateValue);
}

export function formatMessageTime(timestamp: number): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatChatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) {
    return formatMessageTime(timestamp);
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isYesterday) {
    return 'Yesterday';
  }

  return formatShortDate(timestamp);
}

export function buildWhatsAppUrl(params: {
  phone: string;
  title: string;
  dailyRate: number;
  deposit: number;
  startDate?: string;
  endDate?: string;
  days?: number;
  rentTotal?: number;
}): string {
  const formatted = formatWhatsAppNumber(params.phone);
  const lines = [
    `Hi! I found your listing on Rentit and would like to rent:`,
    `Item: ${params.title}`,
    `Rate: ${formatPKR(params.dailyRate)} / day`,
    `Security Deposit: ${formatPKR(params.deposit)} (refundable)`,
  ];

  if (params.startDate && params.endDate && params.days && params.rentTotal !== undefined) {
    lines.push(
      `Dates: ${formatReadableDate(params.startDate)} to ${formatReadableDate(params.endDate)} (${params.days} ${params.days === 1 ? 'day' : 'days'})`
    );
    lines.push(`Estimated Rent Total: ${formatPKR(params.rentTotal)}`);
  }

  lines.push(`Please let me know if it's available for pickup.`);

  return `https://wa.me/${formatted}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below for sandboxed preview iframes
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    const success = document.execCommand('copy');
    document.body.removeChild(textarea);
    return success;
  } catch {
    return false;
  }
}

export function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Unexpected image read error.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Could not process the selected image.'));
      img.onload = () => {
        const MAX_WIDTH = 900;
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        try {
          const compressed = canvas.toDataURL('image/jpeg', 0.75);
          resolve(compressed);
        } catch {
          reject(new Error('Failed to compress the uploaded image.'));
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function safeStorageGet<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeStorageSet(key: string, value: unknown): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Browser storage is full. Try removing old listings or using a smaller photo.',
    };
  }
}

export function sanitizeExternalUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('data:image/')) return trimmed;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
