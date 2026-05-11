import { ReactNode } from "react";
import { clsx } from "clsx";

export function Card({
  title,
  children,
  className
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={clsx(
        "rounded-2xl border border-hairline bg-surface-card p-6 shadow-card transition hover:border-hairline-strong hover:shadow-card-hover",
        className
      )}
    >
      {title ? <h3 className="mb-3 font-display text-lg text-ink">{title}</h3> : null}
      {children}
    </section>
  );
}
