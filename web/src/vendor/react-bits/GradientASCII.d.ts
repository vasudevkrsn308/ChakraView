import type { CSSProperties, JSX } from "react";

/** Types for the vendored React Bits GradientASCII (plain JS source kept as published). */
export interface GradientASCIIProps {
  className?: string;
  style?: CSSProperties;
  [option: string]: unknown;
}
declare function GradientASCII(props: GradientASCIIProps): JSX.Element;
export default GradientASCII;
