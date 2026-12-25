import { FormEvent, useState } from 'react';
import { RentitLogo } from './RentitLogo';

interface LoggedOutScreenProps {
  onSignIn: (name: string, phone: string) => void;
  onContinueAsGuest: () => void;
}

export function LoggedOutScreen({
  onSignIn,
  onContinueAsGuest,
}: LoggedOutScreenProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    let valid = true;

    if (!cleanName) {
      setNameError('Please enter your name.');
      valid = false;
    } else {
      setNameError(null);
    }

    const digits = cleanPhone.replace(/\D/g, '');
    if (digits.length < 10) {
      setPhoneError('Enter a valid phone number (at least 10 digits, e.g. 0300 1234567).');
      valid = false;
    } else {
      setPhoneError(null);
    }

    if (!valid) return;
    onSignIn(cleanName, cleanPhone);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10 transition-colors dark:bg-[#0F172A]">
      <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] dark:border-[#334155] dark:bg-[#1E293B] sm:p-8">
        <div className="flex flex-col items-center text-center">
          <RentitLogo size="md" />
          <p className="mt-3 text-sm font-medium text-[#64748B] dark:text-[#CBD5E1]">
            Rent what you don&apos;t need, earn from what you own
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label
              htmlFor="signin-name"
              className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              Your Name
            </label>
            <input
              id="signin-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError(null);
              }}
              placeholder="e.g., Ali Raza"
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:bg-[#0F172A]"
            />
            {nameError && (
              <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-red-400">
                {nameError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="signin-phone"
              className="mb-1 block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              WhatsApp / Phone Number
            </label>
            <input
              id="signin-phone"
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (phoneError) setPhoneError(null);
              }}
              placeholder="0300 1234567"
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:bg-[#0F172A]"
            />
            {phoneError && (
              <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-red-400">
                {phoneError}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="h-11 w-full rounded-xl bg-[#2563EB] text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#1D4ED8]"
          >
            Sign In
          </button>
        </form>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E2E8F0] dark:bg-[#334155]" />
          <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">or</span>
          <div className="h-px flex-1 bg-[#E2E8F0] dark:bg-[#334155]" />
        </div>

        <button
          type="button"
          onClick={onContinueAsGuest}
          className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-slate-800"
        >
          Continue as Guest
        </button>

        <p className="mt-4 text-center text-[11px] text-[#64748B] dark:text-slate-400">
          Local demo session — saved securely on this device.
        </p>
      </div>
    </div>
  );
}
