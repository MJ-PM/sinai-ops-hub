import { cn } from "@/lib/utils";

export function Logo({
  className,
  compact = false,
  tone = "light",
}: {
  className?: string;
  compact?: boolean;
  tone?: "light" | "dark";
}) {
  const title = tone === "light" ? "text-white" : "text-heading";
  const sub = tone === "light" ? "text-white/70" : "text-slate-brand";
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-white shadow-sm">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path d="M12 21c-3.3-2.1-8-5.4-8-10A5 5 0 0 1 12 7a5.2 5.2 0 0 1 8 4c0 4.6-4.7 7.9-8 10Z" />
          <path d="M15 10.5H9v2.5h2.5V15h1v-2H15v-2.5Z" />
        </svg>
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className={cn("block font-heading text-lg font-semibold tracking-tight", title)}>
            Sinai Healthcare
          </span>
          <span className={cn("block text-[11px] font-semibold uppercase tracking-[0.2em]", sub)}>
            Ops &amp; Compliance Hub
          </span>
        </span>
      )}
    </div>
  );
}

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-5 w-5", className)}
      aria-hidden="true"
    >
      <path d="M12 21c-3.3-2.1-8-5.4-8-10A5 5 0 0 1 12 7a5.2 5.2 0 0 1 8 4c0 4.6-4.7 7.9-8 10Z" />
      <path d="M15 10.5H9v2.5h2.5V15h1v-2H15v-2.5Z" />
    </svg>
  );
}

const avatarHues = [
  "bg-brand-700",
  "bg-rose-brand",
  "bg-slate-brand",
  "bg-ok",
  "bg-warn",
  "bg-brand-600",
];

export function Avatar({
  firstName,
  lastName,
  className,
}: {
  firstName: string;
  lastName: string;
  className?: string;
}) {
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  const hue = avatarHues[(firstName.charCodeAt(0) + lastName.charCodeAt(0)) % avatarHues.length];
  return (
    <span
      className={cn(
        "grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold text-white",
        hue,
        className
      )}
    >
      {initials}
    </span>
  );
}