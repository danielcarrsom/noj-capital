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
    <section className={clsx("rounded-xl border border-zinc-800 bg-soft p-6", className)}>
      {title ? <h3 className="mb-3 text-lg font-semibold">{title}</h3> : null}
      {children}
    </section>
  );
}
