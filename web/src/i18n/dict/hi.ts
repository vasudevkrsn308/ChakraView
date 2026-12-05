import type { Dict } from ".";

/**
 * Hindi texts. Written by the developer, not yet reviewed by a native speaker: have a fluent
 * Hindi reader check every safety instruction before launch (MEMORY.md).
 * Style: simple everyday Hindi (आम बोलचाल), common English loan words kept where people use them
 * (link, OTP, UPI, app, SMS, WhatsApp, QR code), "आप" throughout.
 */
export const hi: Dict = {
  meta: {
    title: "ChakraView: सबके लिए साइबर सुरक्षा",
    description:
      "संदिग्ध लिंक, मैसेज, कॉल और QR कोड जाँचें, सबूत समझें, और जानें कि आगे क्या करना है।",
    shareDescription:
      "कहीं यह स्कैम तो नहीं? संदिग्ध लिंक, मैसेज, कॉल और QR कोड जाँचें, और जानें कि आगे क्या करना है।",
  },
  skipLink: "सीधे मुख्य सामग्री पर जाएँ",
  nav: {
    check: "कुछ जाँचें",
    tools: "टूल्स",
    learn: "सीखें",
    guides: "गाइड",
    alerts: "स्कैम अलर्ट",
    help: "अभी मदद लें",
    about: "हमारे बारे में",
  },
  header: {
    home: "ChakraView होम",
    menu: "मेन्यू",
    openMenu: "मेन्यू खोलें",
    mainNav: "मुख्य",
    signIn: "साइन इन करें",
    myDashboard: "मेरा डैशबोर्ड",
    language: "भाषा",
  },
  senior: {
    compact: "बड़े अक्षर",
    on: "बड़े अक्षर चालू हैं",
    turnOn: "बड़े अक्षर चालू करें",
  },
  footer: {
    tagline:
      "सबके लिए साइबर सुरक्षा। जाँच में हमारे अपने स्कैम नियम और हानिकारक लिंक की एक सार्वजनिक सूची इस्तेमाल होती है, और नतीजे में हमेशा बताया जाता है कि हम क्या जाँच पाए और क्या नहीं।",
    lostMoney: "स्कैम में पैसे गए?",
    call1930: "1930 पर कॉल करें",
    reportPortal: "cybercrime.gov.in पर शिकायत करें",
    stepHelp: "कदम-दर-कदम मदद",
    prepareComplaint: "शिकायत तैयार करें",
    officialNote: "भारत की आधिकारिक हेल्पलाइन और पोर्टल। 4 दिसंबर 2026 को जाँचा गया।",
    navLabel: "फ़ुटर",
    guides: "सुरक्षा गाइड",
    alerts: "आधिकारिक स्कैम अलर्ट",
    about: "हमारे बारे में",
    privacy: "प्राइवेसी",
    terms: "शर्तें",
  },
};
