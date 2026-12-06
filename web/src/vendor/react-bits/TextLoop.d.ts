import type { CSSProperties, JSX } from "react";

/** Types for the vendored React Bits TextLoop (plain JS source kept as published). */
export interface TextLoopProps {
  className?: string;
  style?: CSSProperties;
  [option: string]: unknown;
}
declare function TextLoop(props: TextLoopProps): JSX.Element;
export default TextLoop;
