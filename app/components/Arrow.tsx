export function ExternalArrow({ className = 'size-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M5 11 11 5M6 5h5v5" />
    </svg>
  );
}

export function NewTab() {
  return <span className="sr-only"> (opens in a new tab)</span>;
}
