import { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "ai" | "sample";

const variantClasses: Record<Variant, string> = {
  ai: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  sample: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant: Variant;
}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
