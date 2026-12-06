import type { CSSProperties, JSX } from "react";

/** Types for the vendored React Bits TechText (plain JS source kept as published). */
export interface TechTextProps {
  className?: string;
  style?: CSSProperties;
  [option: string]: unknown;
}
declare function TechText(props: TechTextProps): JSX.Element;
export default TechText;
