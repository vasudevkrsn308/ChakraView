import { Slot } from "radix-ui";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "danger-soft" | "success-soft";
type Size = "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-brand text-[var(--surface)] hover:bg-brand-strong",
  secondary: "border border-ink-700 bg-transparent text-ink-900 hover:bg-paper-sunken",
  ghost: "bg-transparent text-ink-900 hover:bg-paper-sunken",
  danger: "bg-risk-critical text-[var(--surface)] hover:opacity-90",
  // Tinted outline buttons (owner snippets, recoloured: no blue).
  "danger-soft": "border border-risk-critical bg-[color-mix(in_srgb,var(--risk-critical)_10%,transparent)] text-risk-critical hover:bg-[color-mix(in_srgb,var(--risk-critical)_18%,transparent)]",
  "success-soft": "border border-[var(--accent-teal)] bg-[color-mix(in_srgb,var(--accent-teal)_10%,transparent)] text-[var(--accent-teal)] hover:bg-[color-mix(in_srgb,var(--accent-teal)_18%,transparent)]",
};

const sizes: Record<Size, string> = {
  md: "h-10 px-4 text-[0.9375rem]",
  lg: "h-12 px-6 text-base",
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  /** Keeps width, shows a 3-dot pulse, disables the button and announces "busy". */
  loading?: boolean;
  /** Render the child element (e.g. a Link) with button styles. */
  asChild?: boolean;
};

/** DESIGN.md §8 Button: press feedback, visible focus, loading keeps width. */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  asChild = false,
  disabled,
  className,
  children,
  type,
  ...rest
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      type={asChild ? undefined : (type ?? "button")}
      disabled={asChild ? undefined : disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "relative inline-flex select-none items-center justify-center gap-2 rounded-[var(--radius-control)] font-medium",
        "transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-standard)]",
        "active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100",
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    >
      {asChild ? (
        children
      ) : (
        <>
          <span className={cn("inline-flex items-center gap-2", loading && "invisible")}>
            {children}
          </span>
          {loading && (
            <span className="absolute inset-0 flex items-center justify-center gap-1" aria-hidden="true">
              <span className="size-1.5 animate-pulse rounded-full bg-current" />
              <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:150ms]" />
              <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:300ms]" />
            </span>
          )}
        </>
      )}
    </Comp>
  );
}
