import { cn } from "@/lib/utils";

/** Asset-free EaseHome wordmark (orange mark + "Ease" ink / "Home" accent). */
export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-accent font-bold text-white">
        E
      </span>
      <span className="text-xl font-bold tracking-tight">
        <span className="text-ink">Ease</span>
        <span className="text-accent">Home</span>
      </span>
    </span>
  );
}
