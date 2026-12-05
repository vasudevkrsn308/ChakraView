/**
 * Every English text has a Hindi twin. `Dict` is the shape of the English dictionary with every
 * string widened, so the Hindi file must supply exactly the same keys (a missing or extra key is a
 * type error, which fails the build).
 */
export type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => string
    ? (...args: A) => string
    : T extends readonly (infer U)[]
      ? readonly Widen<U>[]
      : { readonly [K in keyof T]: Widen<T[K]> };
