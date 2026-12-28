export function ProductUpLogo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink font-display text-[17px] font-extrabold text-white"
      >
        P
      </span>
      <span className="font-display text-lg font-bold tracking-[-0.02em] text-ink">
        ProductUp
      </span>
    </span>
  );
}
