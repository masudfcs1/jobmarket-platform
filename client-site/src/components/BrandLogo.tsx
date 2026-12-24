import Link from 'next/link';

interface BrandLogoProps {
  variant?: 'default' | 'dark';
  showCountry?: boolean;
  href?: string;
  size?: 'sm' | 'md';
}

export function BrandLogoMark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const dims = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';
  return (
    <span
      className={`inline-flex ${dims} shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 via-emerald-600 to-teal-800 shadow-md shadow-teal-600/25`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 32 32"
        className={size === 'sm' ? 'h-5 w-5' : 'h-6 w-6'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M11 10V8.5C11 7.12 12.12 6 13.5 6H18.5C19.88 6 21 7.12 21 8.5V10"
          stroke="white"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <rect
          x="5"
          y="10"
          width="22"
          height="16"
          rx="4"
          stroke="white"
          strokeWidth="2.3"
        />
        <path
          d="M11 18.2L14.3 21.5L21.2 14.6"
          stroke="#FDE68A"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function BrandLogo({
  variant = 'default',
  showCountry = false,
  href = '/',
  size = 'sm',
}: BrandLogoProps) {
  const isDark = variant === 'dark';

  const content = (
    <span className="flex items-center gap-2.5">
      <BrandLogoMark size={size} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-tight ${
            size === 'sm' ? 'text-lg' : 'text-xl'
          } ${isDark ? 'text-white' : 'text-slate-900 dark:text-white'}`}
        >
          Job <span className={isDark ? 'text-teal-400' : 'text-teal-600'}>Market</span>
          {showCountry && (
            <span className={`font-bold ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
              {' '}
              BD
            </span>
          )}
        </span>
        {!showCountry && (
          <span className="mt-0.5 hidden text-[10px] font-bold uppercase tracking-widest text-slate-400 sm:block">
            Career &amp; Exam Prep
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;

  return <Link href={href}>{content}</Link>;
}
