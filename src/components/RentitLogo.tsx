import { useState } from 'react';

const LOGO_SRC = '/assets/aistudio/Gemini_Generated_Image_8b268091.jpeg';

interface RentitLogoProps {
  size?: 'sm' | 'md';
  className?: string;
}

export function RentitLogo({ size = 'sm', className = '' }: RentitLogoProps) {
  const [hasError, setHasError] = useState(false);

  const dims =
    size === 'md'
      ? 'h-10 w-[86px] rounded-xl'
      : 'h-9 w-[76px] rounded-xl sm:h-[38px] sm:w-[82px]';

  if (hasError) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-[#2563EB] px-3 font-extrabold tracking-tight text-white shadow-sm shadow-blue-600/20 ${dims} ${
          size === 'md' ? 'text-base' : 'text-sm'
        } ${className}`}
      >
        Rentit
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden bg-[#2563EB] shadow-sm shadow-blue-600/15 ${dims} ${className}`}
    >
      <img
        src={LOGO_SRC}
        alt="Rentit"
        onError={() => setHasError(true)}
        className="h-full w-full object-cover object-center"
      />
    </span>
  );
}
