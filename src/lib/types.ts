export interface SareeVariant {
  id: string;
  saree_id: string;
  colour_name: string;
  colour_hex: string;
  image_url: string;
  image_path: string | null;
  is_sold_out: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Saree {
  id: string;
  slug: string;
  name: string;
  fabric: string;
  description: string;
  weave_notes: string;
  price_inr: number;
  is_featured: boolean;
  is_sold_out: boolean;
  created_at: string;
  updated_at: string;
  saree_variants: SareeVariant[];
}

export const SAREE_FABRICS = [
  "Kanjeevaram Silk",
  "Banarasi Silk",
  "Chanderi",
  "Organza",
  "Tussar Silk",
  "Cotton Silk",
] as const;

export const PRICE_TIERS = [
  { id: "all", label: "All prices", min: 0, max: Number.POSITIVE_INFINITY },
  { id: "under-10k", label: "Under ₹10,000", min: 0, max: 9999 },
  { id: "10k-20k", label: "₹10,000 – ₹20,000", min: 10000, max: 20000 },
  { id: "above-20k", label: "Above ₹20,000", min: 20001, max: Number.POSITIVE_INFINITY },
] as const;

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsAppOrderUrl(params: {
  sareeName: string;
  colourName: string;
  priceInr: number;
  fabric?: string;
  sareeUrl?: string;
}): string {
  const phone = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210").replace(/\D/g, "");
  const shopName = process.env.NEXT_PUBLIC_SHOP_NAME || "Kora & Zari";
  const formattedPrice = formatInr(params.priceInr);
  const lines = [
    `Namaste ${shopName}, I would like to order this saree:`,
    `• Saree: ${params.sareeName}`,
    params.fabric ? `• Fabric: ${params.fabric}` : null,
    `• Colour: ${params.colourName}`,
    `• Price: ${formattedPrice}`,
    params.sareeUrl ? `• Link: ${params.sareeUrl}` : null,
    `Please let me know availability and next steps.`,
  ].filter(Boolean);

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildLookWhatsAppUrl(params: {
  sareeName: string;
  colourName: string;
  items: { label: string; priceInr: number }[];
  totalInr: number;
}): string {
  const phone = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210").replace(/\D/g, "");
  const shopName = process.env.NEXT_PUBLIC_SHOP_NAME || "Kora & Zari";
  const lines = [
    `Namaste ${shopName}, I would like to reserve this curated "Try the Look" ensemble:`,
    `• Lead Saree: ${params.sareeName} (${params.colourName})`,
    ...params.items.map((item) => `• ${item.label}: ${formatInr(item.priceInr)}`),
    `• Estimated Look Total: ${formatInr(params.totalInr)}`,
    `Please confirm availability and styling options.`,
  ];

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildBundleWhatsAppUrl(params: {
  picks: { sareeName: string; fabric: string; colourName: string; priceInr: number }[];
  subtotalInr: number;
  discountInr: number;
  finalInr: number;
}): string {
  const phone = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210").replace(/\D/g, "");
  const shopName = process.env.NEXT_PUBLIC_SHOP_NAME || "Kora & Zari";
  const lines = [
    `Namaste ${shopName}, I curated a "Three Silks, One Weave" (15% off) bundle:`,
    ...params.picks.map(
      (p, idx) =>
        `${idx + 1}. ${p.sareeName} (${p.fabric} · ${p.colourName}) — ${formatInr(p.priceInr)}`
    ),
    `• Subtotal: ${formatInr(params.subtotalInr)}`,
    `• 15% Trousseau Savings: -${formatInr(params.discountInr)}`,
    `• Bundle Total: ${formatInr(params.finalInr)}`,
    `Please confirm availability and dispatch details.`,
  ];

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
}
