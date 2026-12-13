/** زخرفة ذهبية على الطراز الفيكتوري: لفّات متناظرة حوالين وردة صغيرة في النص */
export default function Flourish({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  const half = (
    <g fill="none" stroke="#b38f45" strokeWidth="1.3" strokeLinecap="round">
      <path d="M112 20 C130 20 140 8 156 8 C170 8 176 18 168 24 C162 28 154 22 160 16" />
      <path d="M112 20 C132 22 146 32 168 30 C186 28 196 22 214 20" />
      <path d="M184 25 C190 16 202 14 206 20 C209 25 202 28 199 24" />
      <path d="M140 14 C136 10 130 11 130 15" />
      <circle cx="222" cy="20" r="1.8" fill="#b38f45" stroke="none" />
    </g>
  );
  return (
    <svg viewBox="0 0 240 40" className={`h-[1.6em] w-[9em] ${flip ? "-scale-y-100" : ""} ${className}`} aria-hidden>
      {half}
      <g transform="translate(240 0) scale(-1 1)">{half}</g>
      <path d="M120 12 L126 20 L120 28 L114 20 Z" fill="#b38f45" />
      <circle cx="120" cy="20" r="2" fill="#f6ead3" />
    </svg>
  );
}
