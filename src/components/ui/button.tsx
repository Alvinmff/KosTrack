import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-kt-primary text-white shadow-soft hover:bg-kt-primary-dark dark:text-kt-primary-dark dark:hover:opacity-90",
        accent:
          "bg-kt-accent text-white shadow-soft hover:brightness-95 dark:text-slate-950",
        secondary:
          "bg-kt-primary-light text-kt-primary-dark hover:brightness-95 dark:text-emerald-100",
        outline:
          "border border-border bg-kt-surface text-kt-text-primary hover:bg-muted",
        ghost: "text-kt-text-primary hover:bg-muted",
        destructive:
          "bg-kt-danger text-white shadow-soft hover:brightness-95",
      },
      size: {
        default: "h-11 rounded-full px-6 py-2.5",
        sm: "h-9 rounded-full px-4 text-xs",
        lg: "h-12 rounded-full px-8 text-base",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
