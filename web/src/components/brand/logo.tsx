import { MARK_PATH, MARK_VIEWBOX } from "./mark-path";

const [, , VB_W, VB_H] = MARK_VIEWBOX.split(" ").map(Number);

type MarkProps = {
  /** Rendered height in px. Minimum 24 (DESIGN.md §2). */
  height?: number;
  /** Accessible name. Omit when a visible wordmark sits next to the mark. */
  title?: string;
  className?: string;
};

/**
 * The ChakraView mark: a vector trace of the owner-supplied artwork (approved 2026-12-04).
 * Colour comes from --logo-fill: oxblood on paper, paper on night surfaces. Never recolour otherwise.
 */
export function Mark({ height = 32, title, className }: MarkProps) {
  const h = Math.max(24, height);
  const w = Math.round((VB_W / VB_H) * h);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={MARK_VIEWBOX}
      width={w}
      height={h}
      className={className}
      style={{ fill: "var(--logo-fill)" }}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <path fillRule="evenodd" d={MARK_PATH} />
    </svg>
  );
}

export function Logo({ height = 32 }: { height?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Mark height={height} />
      <span className="text-lg font-semibold tracking-[-0.01em] text-ink-900">ChakraView</span>
    </span>
  );
}
