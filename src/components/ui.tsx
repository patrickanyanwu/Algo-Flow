import {
  ButtonHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  forwardRef,
} from "react";
import { twMerge } from "tailwind-merge";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "border-transparent bg-[rgb(var(--color-accent))] text-white shadow-sm shadow-sky-950/10 hover:bg-[rgb(var(--color-accent-strong))]",
  secondary:
    "border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] text-[rgb(var(--color-text))] hover:bg-[rgb(var(--color-surface-raised))]",
  ghost:
    "border-transparent bg-transparent text-[rgb(var(--color-muted))] hover:bg-[rgb(var(--color-surface-strong))] hover:text-[rgb(var(--color-text))]",
  danger:
    "border-transparent bg-[rgb(var(--color-danger))] text-white hover:opacity-90",
};

export function Button({
  className,
  variant = "secondary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
}) {
  return (
    <button
      className={twMerge(
        "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/40 disabled:pointer-events-none disabled:opacity-50",
        buttonVariants[variant],
        className
      )}
      {...props}
    />
  );
}

export function IconButton({
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={twMerge(
        "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] text-[rgb(var(--color-text))] transition hover:bg-[rgb(var(--color-surface-raised))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/40 disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export const Panel = forwardRef<
  HTMLElement,
  {
    children: ReactNode;
    className?: string;
  }
>(function Panel({ children, className }, ref) {
  return (
    <section
      ref={ref}
      className={twMerge(
        "app-surface rounded-lg border p-4 shadow-sm shadow-slate-950/5",
        className
      )}
    >
      {children}
    </section>
  );
});

export function Badge({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={twMerge(
        "inline-flex items-center gap-1 rounded-full border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] px-2.5 py-1 text-xs font-semibold text-[rgb(var(--color-muted))]",
        className
      )}
    >
      {children}
    </span>
  );
}

export function FieldSelect({
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={twMerge(
        "min-h-11 w-full min-w-0 cursor-pointer rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] px-3 py-2 text-sm font-medium text-[rgb(var(--color-text))] transition hover:bg-[rgb(var(--color-surface-raised))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/35 disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}
