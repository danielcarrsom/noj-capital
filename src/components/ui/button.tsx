import { ButtonHTMLAttributes } from "react";
import { clsx } from "clsx";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost";
};

export function Button({ className, variant = "primary", ...props }: Props) {
  return (
    <button
      className={clsx(
        "rounded-full border px-4 py-2 text-sm font-semibold transition",
        variant === "primary"
          ? "border-ink-primary bg-ink-primary text-on-primary hover:bg-ink-active"
          : "border-hairline-strong bg-transparent text-ink hover:border-ink-primary hover:bg-surface-strong",
        className
      )}
      {...props}
    />
  );
}
