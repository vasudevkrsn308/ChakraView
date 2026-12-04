import type { ZxcvbnResult } from "@zxcvbn-ts/core";

type Checker = { check: (password: string, userInputs?: string[]) => ZxcvbnResult };
let checker: Promise<Checker> | null = null;

/** Loads the password dictionaries on first use only (they're large), entirely in the browser. */
export function loadChecker(): Promise<Checker> {
  checker ??= (async () => {
    const [{ ZxcvbnFactory }, common, en] = await Promise.all([
      import("@zxcvbn-ts/core"),
      import("@zxcvbn-ts/language-common"),
      import("@zxcvbn-ts/language-en"),
    ]);
    return new ZxcvbnFactory({
      translations: en.translations,
      graphs: common.adjacencyGraphs,
      dictionary: { ...common.dictionary, ...en.dictionary },
      useLevenshteinDistance: true,
    });
  })();
  return checker;
}

// Words Indian users commonly build passwords from; treated as extra dictionary entries.
export const INDIA_WORDS = [
  "india", "bharat", "mumbai", "delhi", "bangalore", "bengaluru", "chennai", "kolkata", "pune",
  "hyderabad", "krishna", "ganesh", "shiva", "jaihind", "cricket", "sachin", "dhoni", "virat",
  "kohli", "rahul", "priya", "amit", "pooja", "sai", "ram", "om", "jai", "mata", "durga",
] as const; // prettier-ignore
