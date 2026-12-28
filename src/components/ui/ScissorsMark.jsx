export function ScissorsMark({ className = '' }) {
  return (
    <svg viewBox="0 0 42 24" className={className || 'h-6 w-[42px]'} fill="none" aria-hidden="true">
      <circle cx="7" cy="6" r="4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="7" cy="18" r="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="m10.5 8.5 24 12M10.5 15.5l24-12M21 12h1" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
