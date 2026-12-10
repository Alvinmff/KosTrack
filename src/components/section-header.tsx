import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  align?: "left" | "center";
  className?: string;
}

/**
 * Header standar seksi: label kecil (eyebrow), judul besar, dan deskripsi satu kalimat.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "max-w-2xl space-y-3",
        align === "center" ? "mx-auto text-center" : "text-left",
        className
      )}
    >
      <span className="inline-flex items-center rounded-full bg-kt-primary-light/80 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-kt-primary-dark dark:text-emerald-200">
        {eyebrow}
      </span>
      <h2 className="font-heading text-3xl font-extrabold tracking-tight text-kt-text-primary sm:text-4xl">
        {title}
      </h2>
      <p className="text-base text-kt-text-secondary sm:text-lg">
        {description}
      </p>
    </div>
  );
}
