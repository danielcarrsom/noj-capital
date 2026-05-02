import { ButtonHTMLAttributes } from "react";
import { clsx } from "clsx";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost";
};

export function Button({ className, variant = "primary", ...props }: Props) {
  return (
    <button
      className={clsx(
        "rounded-lg border px-4 py-2 text-sm font-medium transition",
        variant === "primary"
          ? "border-white bg-white text-black hover:bg-zinc-200"
          : "border-zinc-700 bg-transparent text-white hover:border-zinc-500",
        className
      )}
      {...props}
    />
  );
}
