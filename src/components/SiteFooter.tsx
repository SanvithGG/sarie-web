import Link from "next/link";
import { SAREE_FABRICS } from "@/lib/types";

export function SiteFooter() {
  const whatsappNumber = (
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210"
  ).replace(/\D/g, "");

  return (
    <footer className="border-t border-[#e5dac9] bg-[#f2eadf]/70 mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid gap-8 md:grid-cols-3">
        <div className="space-y-3">
          <p className="font-serif text-2xl font-semibold text-[#1f1916]">
            Kora &amp; Zari
          </p>
          <p className="text-sm text-[#5f544d] max-w-sm leading-relaxed">
            Small-batch handwoven sarees curated directly from master weaving
            clusters across Kanchipuram, Varanasi, Chanderi, and Bhagalpur.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5f544d]">
            Explore Weaves
          </h2>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {SAREE_FABRICS.map((fabric) => (
              <li key={fabric}>
                <Link
                  href={`/catalogue?fabric=${encodeURIComponent(fabric)}`}
                  className="text-[#1f1916] hover:text-[#8e1b2b] underline-offset-4 hover:underline"
                >
                  {fabric}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5f544d]">
            Concierge Ordering
          </h2>
          <p className="text-sm text-[#5f544d] leading-relaxed">
            No online checkout — tap WhatsApp on any saree to confirm colour
            availability, blouse details, and pan-India dispatch directly with
            our stylists.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                "Namaste Kora & Zari, I would like assistance choosing a saree."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#245c43] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1b4733] transition-colors"
            >
              Chat on WhatsApp
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center rounded-full border border-[#d6c7b2] px-4 py-2 text-xs font-medium text-[#5f544d] hover:text-[#1f1916] hover:bg-[#faf6f0] transition-colors"
            >
              Atelier Admin
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-[#e5dac9] py-4 px-4 sm:px-6 text-center text-xs text-[#5f544d]">
        © {new Date().getFullYear()} Kora &amp; Zari Handloom Atelier. Crafted with
        pure weaves.
      </div>
    </footer>
  );
}
