"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Lang = "en" | "si" | "ta";

interface Dictionary {
  nav: {
    shop: string;
    categories: string;
    featured: string;
    account: string;
    cart: string;
    searchPlaceholder: string;
  };
  hero: {
    eyebrow: string;
    titleStart: string;
    titleHighlight: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    trust1: string;
    trust2: string;
    trust3: string;
    floatTopLabel: string;
    floatTopValue: string;
    floatBottomLabel: string;
    floatBottomValue: string;
  };
  highlights: { title: string; copy: string }[];
  sections: {
    catEyebrow: string;
    catTitle: string;
    catSub: string;
    featEyebrow: string;
    featTitle: string;
    featSub: string;
    viewAll: string;
    storeEyebrow: string;
    storeTitle: string;
    storeCopy: string;
    storeCta: string;
    paymentLabel: string;
    footerRight: string;
  };
  common: {
    addToCart: string;
    added: string;
    inStock: string;
    outOfStock: string;
    all: string;
  };
}

const dict: Record<Lang, Dictionary> = {
  en: {
    nav: {
      shop: "Shop",
      categories: "Categories",
      featured: "Featured",
      account: "Account",
      cart: "Cart",
      searchPlaceholder: "Search phones, tablets, watches..."
    },
    hero: {
      eyebrow: "Cell Mart Pro • Sri Lanka",
      titleStart: "Technology that moves",
      titleHighlight: "you forward.",
      subtitle:
        "Discover flagship smartphones, tablets, and precision accessories curated for Sri Lanka. Verified quality, warranty backed, delivered islandwide.",
      ctaPrimary: "Shop collection",
      ctaSecondary: "Browse categories",
      trust1: "Verified genuine",
      trust2: "25-district delivery",
      trust3: "Warranty backed",
      floatTopLabel: "Delivery",
      floatTopValue: "All 25 Districts",
      floatBottomLabel: "Starting from",
      floatBottomValue: "Rs. 14,500"
    },
    highlights: [
      { title: "Trusted quality", copy: "Carefully verified authentic devices" },
      { title: "Islandwide delivery", copy: "Insured doorstep delivery across Sri Lanka" },
      { title: "Dedicated support", copy: "Online and in-store care whenever you need it" }
    ],
    sections: {
      catEyebrow: "Shop by category",
      catTitle: "Explore categories",
      catSub: "Built for everyday performance.",
      featEyebrow: "Featured lineup",
      featTitle: "Popular right now",
      featSub: "Ready to order online or pick up in store.",
      viewAll: "View all products",
      storeEyebrow: "Online + Physical Store",
      storeTitle: "Your next device is waiting.",
      storeCopy:
        "Browse real inventory, manage your orders from your customer account, and pay securely with Sri Lankan payment gateways rolling out next.",
      storeCta: "Open catalog",
      paymentLabel: "Payment options",
      footerRight: "Premium technology. Islandwide."
    },
    common: {
      addToCart: "Add to cart",
      added: "Added",
      inStock: "In stock",
      outOfStock: "Out of stock",
      all: "All"
    }
  },
  si: {
    nav: {
      shop: "වෙළඳසැල",
      categories: "වර්ග",
      featured: "විශේෂිත",
      account: "ගිණුම",
      cart: "කරත්තය",
      searchPlaceholder: "දුරකථන, ටැබ්ලට්, ඔරලෝසු සොයන්න..."
    },
    hero: {
      eyebrow: "Cell Mart Pro • ශ්‍රී ලංකාව",
      titleStart: "ඔබව ඉදිරියට ගෙනයන",
      titleHighlight: "නවීන තාක්ෂණය.",
      subtitle:
        "Cell Mart Pro වෙතින් උසස් තත්ත්වයේ ස්මාර්ට්ෆෝන්, ටැබ්ලට් සහ උපාංග ලබාගන්න. වගකීම් සහිතව දිවයින පුරා ආරක්ෂිතව ගෙන්වා ගන්න.",
      ctaPrimary: "එකතුව බලන්න",
      ctaSecondary: "වර්ග තෝරන්න",
      trust1: "විශ්වාසවන්ත උපාංග",
      trust2: "දිස්ත්‍රික්ක 25 පුරා",
      trust3: "වගකීම් සහතිකය",
      floatTopLabel: "බෙදාහැරීම",
      floatTopValue: "දිස්ත්‍රික්ක 25 පුරා",
      floatBottomLabel: "ආරම්භය",
      floatBottomValue: "Rs. 14,500"
    },
    highlights: [
      { title: "විශ්වාසවන්ත තත්ත්වය", copy: "පරීක්ෂා කළ උසස් තත්ත්වයේ උපාංග" },
      { title: "දිවයින පුරා බෙදාහැරීම", copy: "ශ්‍රී ලංකාව පුරා ආරක්ෂිතව ගෙන්වා ගන්න" },
      { title: "පාරිභෝගික සහාය", copy: "ඔන්ලයින් සහ වෙළඳසැලෙන් සහාය" }
    ],
    sections: {
      catEyebrow: "වර්ග අනුව",
      catTitle: "වර්ග අනුව සොයන්න",
      catSub: "තවත් තාක්ෂණය. තවත් අවස්ථා.",
      featEyebrow: "විශේෂිත පෙළගැස්ම",
      featTitle: "දැන් ජනප්‍රිය උපාංග",
      featSub: "ඔන්ලයින් ඇණවුම් කරන්න හෝ වෙළඳසැලෙන් ලබාගන්න.",
      viewAll: "සියලුම උපාංග",
      storeEyebrow: "ඔන්ලයින් + වෙළඳසැල",
      storeTitle: "ඔබේ ඊළඟ දුරකථනය බලා සිටියි.",
      storeCopy:
        "සියලුම උපාංග පරීක්ෂා කර, ඔබේ ගිණුමෙන් ඇණවුම් කළමනාකරණය කර, පහසුවෙන් ගෙන්වා ගන්න.",
      storeCta: "වෙළඳසැලට යන්න",
      paymentLabel: "ගෙවීම් ක්‍රම",
      footerRight: "ප්‍රීමියම් තාක්ෂණය. දිවයින පුරා."
    },
    common: {
      addToCart: "කරත්තයට එක් කරන්න",
      added: "එක් කළා",
      inStock: "තොග ඇත",
      outOfStock: "තොග අවසන්",
      all: "සියල්ල"
    }
  },
  ta: {
    nav: {
      shop: "கடை",
      categories: "வகைகள்",
      featured: "சிறப்பம்சம்",
      account: "கணக்கு",
      cart: "கூடை",
      searchPlaceholder: "ஸ்மார்ட்போன்கள், டேப்லெட்கள் தேடுங்கள்..."
    },
    hero: {
      eyebrow: "Cell Mart Pro • இலங்கை",
      titleStart: "உங்களை முன்னோக்கி நகர்த்தும்",
      titleHighlight: "நவீன தொழில்நுட்பம்.",
      subtitle:
        "Cell Mart Pro இல் உயர்தர ஸ்மார்ட்போன்கள், டேப்லெட்கள் மற்றும் தொழில்நுட்ப உபகரணங்களை கண்டறியுங்கள். உத்தரவாதத்துடன் நாடு முழுவதும் விநியோகம்.",
      ctaPrimary: "சேகரிப்பைப் பார்",
      ctaSecondary: "வகைகள்",
      trust1: "நம்பகமான சாதனங்கள்",
      trust2: "25 மாவட்ட விநியோகம்",
      trust3: "உத்தரவாதம் உள்ளது",
      floatTopLabel: "விநியோகம்",
      floatTopValue: "25 மாவட்டங்களும்",
      floatBottomLabel: "தொடக்கம்",
      floatBottomValue: "Rs. 14,500"
    },
    highlights: [
      { title: "நம்பகமான தரம்", copy: "கவனமாக சரிபார்க்கப்பட்ட சாதனங்கள்" },
      { title: "நாடு முழுவதும் விநியோகம்", copy: "இலங்கை முழுவதும் பாதுகாப்பான விநியோகம்" },
      { title: "வாடிக்கையாளர் ஆதரவு", copy: "எப்போதும் உங்களுக்காக நாங்கள்" }
    ],
    sections: {
      catEyebrow: "வகையின் அடிப்படையில்",
      catTitle: "வகைகளைப் பார்க்கவும்",
      catSub: "மேலும் தொழில்நுட்பம். மேலும் வாய்ப்புகள்.",
      featEyebrow: "தேர்ந்தெடுக்கப்பட்டவை",
      featTitle: "இப்போது பிரபலமானவை",
      featSub: "ஆன்லைனில் ஆர்டர் செய்யுங்கள் அல்லது கடையில் பெறுங்கள்.",
      viewAll: "அனைத்து தயாரிப்புகள்",
      storeEyebrow: "ஆன்லைன் + கடை",
      storeTitle: "உங்கள் அடுத்த சாதனம் காத்திருக்கிறது.",
      storeCopy:
        "சாதனங்களை பார்த்து, உங்கள் கணக்கில் ஆர்டர்களை நிர்வகித்து, பாதுகாப்பாக பெறுங்கள்.",
      storeCta: "கடையை திற",
      paymentLabel: "கட்டண முறைகள்",
      footerRight: "உயர்தர தொழில்நுட்பம். நாடு முழுவதும்."
    },
    common: {
      addToCart: "கூடையில் சேர்",
      added: "சேர்க்கப்பட்டது",
      inStock: "கையிருப்பில் உள்ளது",
      outOfStock: "கையிருப்பு இல்லை",
      all: "அனைத்தும்"
    }
  }
};

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dictionary;
}

const LANG_KEY = "cell_mart_pro_lang";
const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANG_KEY) as Lang | null;
      if (saved === "en" || saved === "si" || saved === "ta") {
        setLangState(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  function setLang(next: Lang) {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: dict[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
