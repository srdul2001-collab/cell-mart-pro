"use client";

import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";

export function WhatsAppFloat() {
  if (!WHATSAPP_NUMBER) return null;

  const clean = WHATSAPP_NUMBER.replace(/[^0-9]/g, "");
  const href = `https://wa.me/${clean}?text=${encodeURIComponent(
    "Hello Cell Mart Pro! I would like to inquire about your devices."
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-xs font-bold text-white shadow-[0_12px_32px_rgba(5,150,105,0.45)] transition hover:-translate-y-0.5 hover:bg-emerald-500"
    >
      <MessageCircle size={18} />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}

export function buildWhatsAppOrderUrl(productName: string, priceLkr: number): string | null {
  if (!WHATSAPP_NUMBER) return null;
  const clean = WHATSAPP_NUMBER.replace(/[^0-9]/g, "");
  const text = `Hello Cell Mart Pro! I want to order: ${productName} (Rs. ${new Intl.NumberFormat("en-LK").format(priceLkr)}). Please confirm availability.`;
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
}
