import type { CSSProperties, JSX } from "react";

/** Types for the vendored React Bits MagnetLines (plain JS source kept as published). */
export interface MagnetLinesProps {
  className?: string;
  style?: CSSProperties;
  [option: string]: unknown;
}
declare function MagnetLines(props: MagnetLinesProps): JSX.Element;
export default MagnetLines;
