import { cn } from "@/lib/utils";

/**
 * Logo orisinal KosTrack: gabungan siluet atap rumah kos dan garis daftar catatan/kamar.
 */
export function KosTrackLogo({
  className,
  showText = true,
}: {
  className?: string;
  showText?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-kt-primary text-white shadow-soft dark:text-kt-primary-dark">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M3.5 10.5L12 3.5L20.5 10.5V19.5C20.5 20.0523 20.0523 20.5 19.5 20.5H4.5C3.94772 20.5 3.5 20.0523 3.5 19.5V10.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 13H15.5M8.5 16.5H13"
            stroke="#F28C4B"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showText && (
        <span className="font-heading text-xl font-extrabold tracking-tight text-kt-text-primary">
          Kos<span className="font-semibold text-kt-primary">Track</span>
        </span>
      )}
    </span>
  );
}
