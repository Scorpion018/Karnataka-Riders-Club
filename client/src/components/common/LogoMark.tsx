import { useId } from 'react';

export function LogoMark({ className = 'h-10 w-10' }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dc2626" />
          <stop offset="1" stopColor="#f97316" />
        </linearGradient>
      </defs>
      <path d="M32 3 L56 14 L51 46 L32 61 L13 46 L8 14 Z" fill={`url(#${id})`} />
      <path d="M18 27 L32 39 L46 27 L46 34 L32 47 L18 34 Z" fill="#0a0a0b" />
      <path d="M20 17 L32 11 L44 17 L32 23 Z" fill="#0a0a0b" opacity="0.85" />
    </svg>
  );
}
