import type { Metadata } from "next";
import { getAllSarees } from "@/lib/sarees";
import { CatalogueBrowser } from "@/components/CatalogueBrowser";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catalogue",
  description:
    "Browse handloom sarees filtered by fabric, colour, and price. Order directly via WhatsApp.",
};

interface CataloguePageProps {
  searchParams: Promise<{
    fabric?: string;
    colour?: string;
    price?: string;
    q?: string;
  }>;
}

export default async function CataloguePage({
  searchParams,
}: CataloguePageProps) {
  const params = await searchParams;
  const sarees = await getAllSarees();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <header className="space-y-2 border-b border-[#e5dac9] pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8e1b2b]">
          The Loom Archive
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#1f1916]">
          Handloom Saree Catalogue
        </h1>
        <p className="text-sm sm:text-base text-[#5f544d] max-w-2xl">
          Filter by weave, shade, or price tier. Tap any colour swatch on a
          card to preview the drape before opening details.
        </p>
      </header>

      <CatalogueBrowser
        sarees={sarees}
        initialFabric={params.fabric}
        initialColour={params.colour}
        initialPriceTier={params.price}
        initialQuery={params.q}
      />
    </div>
  );
}
