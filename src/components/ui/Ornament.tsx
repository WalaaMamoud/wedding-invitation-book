export default function Ornament({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 16" className={`h-4 w-40 ${className}`} aria-hidden>
      <path d="M4 8 H82 M118 8 H196" stroke="#b38f45" strokeWidth="1" />
      <path d="M100 1 L106 8 L100 15 L94 8 Z" fill="#b38f45" />
      <circle cx="88" cy="8" r="1.8" fill="#b38f45" />
      <circle cx="112" cy="8" r="1.8" fill="#b38f45" />
    </svg>
  );
}
