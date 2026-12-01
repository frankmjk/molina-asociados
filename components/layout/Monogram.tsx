import { cn } from "@/lib/utils";

export function Monogram({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-xl border border-line-gold bg-[linear-gradient(160deg,rgb(202_154_86/0.16),transparent_60%)] font-serif text-[0.8125rem] font-bold tracking-[-0.03em] text-accent-text",
        className,
      )}
    >
      M&amp;A
    </span>
  );
}
