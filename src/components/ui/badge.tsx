import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-kt-primary-light text-kt-primary-dark dark:text-emerald-200",
        accent:
          "bg-kt-accent-light text-orange-900 dark:text-orange-200",
        success:
          "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
        warning:
          "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
        danger:
          "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
        outline:
          "border border-border bg-transparent text-kt-text-secondary",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
