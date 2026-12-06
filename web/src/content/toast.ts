import type { Lang } from "@/i18n/config";

/** Pop-up alert chrome (UI_UPGRADE_PROMPT.md §5). */
export type ToastText = { region: string; dismiss: string };

const T: Record<Lang, ToastText> = {
  en: { region: "Notifications", dismiss: "Dismiss" },
  hi: { region: "सूचनाएँ", dismiss: "बंद करें" },
  mr: { region: "सूचना", dismiss: "बंद करा" },
  bn: { region: "বিজ্ঞপ্তি", dismiss: "বন্ধ করুন" },
  ta: { region: "அறிவிப்புகள்", dismiss: "மூடு" },
  te: { region: "నోటిఫికేషన్లు", dismiss: "మూసివేయి" },
  gu: { region: "સૂચનાઓ", dismiss: "બંધ કરો" },
};

export function toastTextFor(lang: Lang): ToastText {
  return T[lang];
}
