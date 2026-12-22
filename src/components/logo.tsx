export function Logo({ className = "text-2xl" }: { className?: string }) {
  return (
    <span dir="ltr" className={`inline-flex items-center gap-2.5 font-black leading-none ${className}`}>
      <svg viewBox="0 0 56 36" className="h-[0.95em] w-auto fill-neon" aria-hidden>
        <path d="M0 15.500h56v5H0zM9 0h7v36H9zM40 0h7v36h-7z" />
      </svg>
      <span className="pt-[0.18em]">LINEGYM</span>
    </span>
  );
}
