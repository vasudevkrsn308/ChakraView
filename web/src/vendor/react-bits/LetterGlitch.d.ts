import type { CSSProperties, JSX } from "react";

/** Types for the vendored React Bits LetterGlitch (plain JS source kept as published). */
export interface LetterGlitchProps {
  className?: string;
  style?: CSSProperties;
  [option: string]: unknown;
}
declare function LetterGlitch(props: LetterGlitchProps): JSX.Element;
export default LetterGlitch;
