"use client";

import { createContext, useContext, useState } from "react";

export type Lang = "en" | "si" | "ta";

interface Dictionary {
  nav: {
    shop: string;
    categories: string;
    featured: string;
    whyUs: string;
    explore: string;
    searchPlaceholder: string;
  };
  hero: {
    badge: string;
    titleStart: string;
    titleHighlight: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    trust1: string;
    trust2: string;
    trust3: string;
    screenTag: string;
    screenLabel: string;
    floatTopLabel: string;
    floatTopValue: string;
    floatBottomLabel: string;
    floatBottomValue: string;
  };
  highlights: {
    title: string;
    copy: string;
  }[];
  sections: {
    catEyebrow: string;
    catTitle: string;
    catSub: string;
    featEyebrow: string;
    featTitle: string;
    featSub: string;
    featNote: string;
    storeEyebrow: string;
    storeTitle: string;
    storeCopy: string;
    storeBadge: string;
    paymentLabel: string;
    footerRight: string;
  };
  categories: string[];
}

const dict: Record<Lang, Dictionary> = {
  en: {
    nav: {
      shop: "Shop",
      categories: "Categories",
      featured: "Featured",
      whyUs: "Why Us",
      explore: "Explore Store",
      searchPlaceholder: "Search smartphones, watches, accessories..."
    },
    hero: {
      badge: "Sri Lanka's Next-Gen Mobile Store",
      titleStart: "Technology that moves",
      titleHighlight: "you forward.",
      subtitle:
        "Discover flagship smartphones, tablets, and everyday tech essentials at Cell Mart Pro. Engineered for performance, delivered islandwide.",
      ctaPrimary: "Explore collection",
      ctaSecondary: "Browse categories",
      trust1: "Genuine devices",
      trust2: "Islandwide delivery",
      trust3: "Warranty backed",
      screenTag: "Flagship Series",
      screenLabel: "Power your world",
      floatTopLabel: "Delivery",
      floatTopValue: "All 25 Districts",
      floatBottomLabel: "Next upgrade",
      floatBottomValue: "Starts with you."
    },
    highlights: [
      { title: "Trusted quality", copy: "Carefully verified authentic devices" },
      { title: "Islandwide delivery", copy: "Safe doorstep delivery across Sri Lanka" },
      { title: "Dedicated support", copy: "Online & in-store assistance when needed" }
    ],
    sections: {
      catEyebrow: "Find your next favourite",
      catTitle: "Explore categories",
      catSub: "More tech. More possibilities.",
      featEyebrow: "Curated preview",
      featTitle: "Featured lineup",
      featSub: "Live inventory and pricing will sync directly from Supabase.",
      featNote: "Catalog syncing soon",
      storeEyebrow: "Cell Mart Pro",
      storeTitle: "Your next device is waiting.",
      storeCopy:
        "Our online catalogue is being prepared. Secure customer accounts, real-time stock tracking, and Sri Lankan online payments are rolling out next.",
      storeBadge: "Store setup in progress",
      paymentLabel: "Upcoming payment gateways",
      footerRight: "Premium technology. Islandwide."
    },
    categories: ["Smartphones", "Tablets", "Smart Watches", "Accessories"]
  },
  si: {
    nav: {
      shop: "වෙළඳසැල",
      categories: "වර්ග",
      featured: "විශේෂිත",
      whyUs: "ඇයි අපි?",
      explore: "වෙළඳසැලට",
      searchPlaceholder: "දුරකථන, ඔරලෝසු, උපාංග සොයන්න..."
    },
    hero: {
      badge: "ශ්‍රී ලංකාවේ නවීනතම ජංගම දුරකථන වෙළඳසැල",
      titleStart: "ඔබව ඉදිරියට ගෙනයන",
      titleHighlight: "නවීන තාක්ෂණය.",
      subtitle:
        "Cell Mart Pro වෙතින් උසස් තත්ත්වයේ ස්මාර්ට්ෆෝන්, ටැබ්ලට් සහ උපාංග ලබාගන්න. දිවයින පුරා ආරක්ෂිතව ගෙන්වා ගන්න.",
      ctaPrimary: "එකතුව බලන්න",
      ctaSecondary: "වර්ග තෝරන්න",
      trust1: "විශ්වාසදායක උපාංග",
      trust2: "දිවයින පුරා බෙදාහැරීම",
      trust3: "වගකීම් සහතිකය",
      screenTag: "Flagship එකතුව",
      screenLabel: "ඔබේ ලෝකය බලගන්වන්න",
      floatTopLabel: "බෙදාහැරීම",
      floatTopValue: "දිස්ත්‍රික්ක 25 පුරා",
      floatBottomLabel: "ඊළඟ පියවර",
      floatBottomValue: "ඔබෙන් ආරම්භ වේ."
    },
    highlights: [
      { title: "විශ්වාසවන්ත තත්ත්වය", copy: "පරීක්ෂා කළ උසස් තත්ත්වයේ උපාංග" },
      { title: "දිවයින පුරා බෙදාහැරීම", copy: "ශ්‍රී ලංකාව පුරා ආරක්ෂිතව ගෙන්වා ගන්න" },
      { title: "පාරිභෝගික සහාය", copy: "ඔන්ලයින් සහ වෙළඳසැලෙන් සහාය" }
    ],
    sections: {
      catEyebrow: "ඔබට ගැළපෙන උපාංගය",
      catTitle: "වර්ග අනුව සොයන්න",
      catSub: "තවත් තාක්ෂණය. තවත් අවස්ථා.",
      featEyebrow: "විශේෂිත පෙළගැස්ම",
      featTitle: "ජනප්‍රිය උපාංග",
      featSub: "සජීවී මිල ගණන් සහ තොග Supabase හරහා සම්බන්ධ වනු ඇත.",
      featNote: "Catalog එක සකසමින් පවතී",
      storeEyebrow: "Cell Mart Pro",
      storeTitle: "ඔබේ ඊළඟ දුරකථනය බලා සිටියි.",
      storeCopy:
        "අපගේ ඔන්ලයින් වෙළඳසැල සකස් කරමින් පවතී. පාරිභෝගික ගිණුම්, සජීවී තොග සහ ශ්‍රී ලාංකික ගෙවීම් ක්‍රම ඊළඟට එකතු වේ.",
      storeBadge: "වෙළඳසැල සකසමින් පවතී",
      paymentLabel: "එකතු වන ගෙවීම් ක්‍රම",
      footerRight: "ප්‍රීමියම් තාක්ෂණය. දිවයින පුරා."
    },
    categories: ["ස්මාර්ට්ෆෝන්", "ටැබ්ලට්", "ස්මාර්ට් ඔරලෝසු", "උපාංග"]
  },
  ta: {
    nav: {
      shop: "கடை",
      categories: "வகைகள்",
      featured: "சிறப்பம்சம்",
      whyUs: "ஏன் நாங்கள்",
      explore: "கடையை பார்",
      searchPlaceholder: "ஸ்மார்ட்போன்கள், கடிகாரங்கள், பாகங்கள் தேடுங்கள்..."
    },
    hero: {
      badge: "இலங்கையின் நவீன மொபைல் ஸ்டோர்",
      titleStart: "உங்களை முன்னோக்கி நகர்த்தும்",
      titleHighlight: "நவீன தொழில்நுட்பம்.",
      subtitle:
        "Cell Mart Pro இல் உயர்தர ஸ்மார்ட்போன்கள், டேப்லெட்கள் மற்றும் தொழில்நுட்ப உபகரணங்களை கண்டறியுங்கள். நாடு முழுவதும் விநியோகம்.",
      ctaPrimary: "சேகரிப்பைப் பார்க்கவும்",
      ctaSecondary: "வகைகள்",
      trust1: "நம்பகமான சாதனங்கள்",
      trust2: "நாடு முழுவதும் விநியோகம்",
      trust3: "உத்தரவாதம் உள்ளது",
      screenTag: "Flagship வரிசை",
      screenLabel: "உங்கள் உலகை இயக்குங்கள்",
      floatTopLabel: "விநியோகம்",
      floatTopValue: "25 மாவட்டங்களும்",
      floatBottomLabel: "அடுத்த மேம்படுத்தல்",
      floatBottomValue: "உங்களிடம் தொடங்குகிறது."
    },
    highlights: [
      { title: "நம்பகமான தரம்", copy: "கவனமாக சரிபார்க்கப்பட்ட சாதனங்கள்" },
      { title: "நாடு முழுவதும் விநியோகம்", copy: "இலங்கை முழுவதும் பாதுகாப்பான விநியோகம்" },
      { title: "வாடிக்கையாளர் ஆதரவு", copy: "எப்போதும் உங்களுக்காக நாங்கள்" }
    ],
    sections: {
      catEyebrow: "உங்களுக்கு பிடித்ததை தேடுங்கள்",
      catTitle: "வகைகளைப் பார்க்கவும்",
      catSub: "மேலும் தொழில்நுட்பம். மேலும் வாய்ப்புகள்.",
      featEyebrow: "தேர்ந்தெடுக்கப்பட்டவை",
      featTitle: "சிறப்பு வரிசை",
      featSub: "நேரடி விலை மற்றும் கையிருப்பு Supabase மூலம் இணைக்கப்படும்.",
      featNote: "பட்டியல் தயாராகிறது",
      storeEyebrow: "Cell Mart Pro",
      storeTitle: "உங்கள் அடுத்த சாதனம் காத்திருக்கிறது.",
      storeCopy:
        "எங்கள் ஆன்லைன் கடை தயாராகி வருகிறது. வாடிக்கையாளர் கணக்குகள் மற்றும் இலங்கை ஆன்லைன் கட்டண முறைகள் விரைவில் இணைக்கப்படும்.",
      storeBadge: "தயாரிப்பு பணியில்",
      paymentLabel: "வரவிருக்கும் கட்டண முறைகள்",
      footerRight: "உயர்தர தொழில்நுட்பம். நாடு முழுவதும்."
    },
    categories: ["ஸ்மார்ட்போன்கள்", "டேப்லெட்கள்", "ஸ்மார்ட் வாட்ச்கள்", "உபகரணங்கள்"]
  }
};

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  return (
    <LanguageContext.Provider value={{ lang, setLang, t: dict[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
