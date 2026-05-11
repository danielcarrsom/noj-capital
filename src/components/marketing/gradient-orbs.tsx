/** Minimal atmospheric depth — monochrome, Revolut-precision (no saturated fills). */
export function GradientOrbs() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className="orb-bloom absolute -left-32 top-0 h-[min(26rem,55vw)] w-[min(26rem,55vw)] rounded-full bg-white"
        style={{ transform: "translate(5%, -15%)" }}
      />
      <div
        className="orb-bloom absolute right-[-15%] top-1/4 h-[min(22rem,48vw)] w-[min(22rem,48vw)] rounded-full bg-white"
      />
      <div className="orb-bloom absolute bottom-[-20%] left-1/4 h-80 w-80 rounded-full bg-white" />
    </div>
  );
}
