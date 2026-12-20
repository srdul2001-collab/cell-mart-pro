export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  brand: string;
  categorySlug: string;
  categoryName: string;
  priceLkr: number;
  compareAtPriceLkr?: number | null;
  imageUrl: string;
  description: {
    en: string;
    si: string;
    ta: string;
  };
  specs: string[];
  stock: number;
  isFeatured?: boolean;
}

export interface CatalogCategory {
  slug: string;
  name: {
    en: string;
    si: string;
    ta: string;
  };
  imageUrl: string;
}

export const FALLBACK_CATEGORIES: CatalogCategory[] = [
  {
    slug: "smartphones",
    name: { en: "Smartphones", si: "ස්මාර්ට්ෆෝන්", ta: "ஸ்மார்ட்போன்கள்" },
    imageUrl: "/images/hero-phone.jpg"
  },
  {
    slug: "tablets",
    name: { en: "Tablets", si: "ටැබ්ලට්", ta: "டேப்லெட்கள்" },
    imageUrl: "/images/tablet.jpg"
  },
  {
    slug: "smart-watches",
    name: { en: "Smart Watches", si: "ස්මාර්ට් ඔරලෝසු", ta: "ஸ்மார்ட் வாட்ச்கள்" },
    imageUrl: "/images/watch.jpg"
  },
  {
    slug: "accessories",
    name: { en: "Accessories", si: "උපාංග", ta: "உபகரணங்கள்" },
    imageUrl: "/images/charger.jpg"
  }
];

export const FALLBACK_PRODUCTS: CatalogProduct[] = [
  {
    id: "demo-apex-16-pro",
    slug: "apex-titanium-16-pro-256gb",
    name: "Apex Titanium 16 Pro",
    brand: "Apex",
    categorySlug: "smartphones",
    categoryName: "Smartphones",
    priceLkr: 389900,
    compareAtPriceLkr: 419900,
    imageUrl: "/images/hero-phone.jpg",
    description: {
      en: "Flagship 5G smartphone featuring a machined titanium frame, triple pro camera system, 120Hz LTPO display, and all-day battery endurance.",
      si: "Titanium frame, triple pro කැමරා පද්ධතිය, 120Hz LTPO display සහ දවස පුරා බැටරි ආයු කාලය සහිත flagship 5G ස්මාර්ට්ෆෝනය.",
      ta: "டைட்டானியம் வடிவமைப்பு, மூன்று புரோ கேமராக்கள், 120Hz LTPO திரை மற்றும் நாள் முழுவதும் நீடிக்கும் பேட்டரியுடன் கூடிய 5G ஸ்மார்ட்போன்."
    },
    specs: ["256GB NVMe Storage", "5G Dual SIM / eSIM", "Grade-5 Titanium Frame", "1-Year Warranty"],
    stock: 9,
    isFeatured: true
  },
  {
    id: "demo-slate-air-11",
    slug: "slate-air-oled-11",
    name: 'Slate Air OLED 11"',
    brand: "Slate",
    categorySlug: "tablets",
    categoryName: "Tablets",
    priceLkr: 219500,
    compareAtPriceLkr: 239000,
    imageUrl: "/images/tablet.jpg",
    description: {
      en: "Ultra-thin 120Hz OLED tablet crafted for creative workflows, crisp media streaming, and effortless portability.",
      si: "නිර්මාණශීලී වැඩ, streaming සහ එදිනෙදා කාර්යයන් සඳහා 120Hz OLED display එකක් සහිත සිහින් ටැබ්ලට් එක.",
      ta: "படைப்பாற்றல், மீடியா ஸ்ட்ரீமிங் மற்றும் அன்றாட பயன்பாட்டிற்கான 120Hz OLED திரையுடன் கூடிய மெல்லிய டேப்லெட்."
    },
    specs: ['11" 120Hz OLED', "256GB Storage", "Wi-Fi 6E + 5G Ready", "Quad Studio Speakers"],
    stock: 6,
    isFeatured: true
  },
  {
    id: "demo-pulse-watch-x",
    slug: "pulse-watch-x-titanium",
    name: "Pulse Watch X Titanium",
    brand: "Pulse",
    categorySlug: "smart-watches",
    categoryName: "Smart Watches",
    priceLkr: 129000,
    compareAtPriceLkr: null,
    imageUrl: "/images/watch.jpg",
    description: {
      en: "Sapphire glass smartwatch engineered with dual-band GPS, continuous health telemetry, and 72-hour battery life.",
      si: "Sapphire glass වීදුරු, dual-band GPS, සෞඛ්‍ය නිරීක්ෂණ සහ පැය 72 බැටරි ආයු කාලය සහිත ස්මාර්ට් ඔරලෝසුව.",
      ta: "சபையர் கண்ணாடி, GPS, ஆரோக்கிய கண்காணிப்பு மற்றும் 72 மணிநேர பேட்டரி ஆயுளுடன் கூடிய ஸ்மார்ட் வாட்ச்."
    },
    specs: ["Sapphire Crystal Glass", "Dual-Band GPS", "50m Water Resistant", "72h Battery Life"],
    stock: 11,
    isFeatured: true
  },
  {
    id: "demo-volt-65w",
    slug: "volt-65w-gan-fast-charge-kit",
    name: "Volt 65W GaN Charge Kit",
    brand: "Volt",
    categorySlug: "accessories",
    categoryName: "Accessories",
    priceLkr: 14500,
    compareAtPriceLkr: 17500,
    imageUrl: "/images/charger.jpg",
    description: {
      en: "Compact dual-port 65W GaN wall adapter bundled with a 2m braided navy USB-C cable for cool, rapid charging.",
      si: "ආරක්ෂිත හා වේගවත් charging සඳහා dual-port 65W GaN charger එක සහ 2m braided USB-C cable එක.",
      ta: "பாதுகாப்பான மற்றும் வேகமான சார்ஜிங்கிற்கான dual-port 65W GaN சார்ஜர் மற்றும் 2m braided USB-C கேபிள்."
    },
    specs: ["65W Dual USB-C GaN", "2m Braided Cable", "Surge Protection", "6-Month Warranty"],
    stock: 24,
    isFeatured: true
  }
];

export function formatLkr(amount: number): string {
  return `Rs. ${new Intl.NumberFormat("en-LK", {
    maximumFractionDigits: 0
  }).format(amount)}`;
}
