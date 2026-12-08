import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllSarees, getSareeBySlugOrId } from "@/lib/sarees";
import { SareeDetailView } from "@/components/SareeDetailView";

export const dynamic = "force-dynamic";

interface SareeDetailPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ colour?: string }>;
}

export async function generateMetadata({
  params,
}: SareeDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const saree = await getSareeBySlugOrId(slug);
  if (!saree) {
    return { title: "Saree Not Found" };
  }
  return {
    title: saree.name,
    description: `${saree.fabric} saree — ${saree.description}`.slice(0, 155),
  };
}

export default async function SareeDetailPage({
  params,
  searchParams,
}: SareeDetailPageProps) {
  const { slug } = await params;
  const { colour } = await searchParams;
  const saree = await getSareeBySlugOrId(slug);

  if (!saree) {
    notFound();
  }

  const all = await getAllSarees();
  const related = all
    .filter((s) => s.id !== saree.id)
    .sort((a, b) =>
      a.fabric === saree.fabric && b.fabric !== saree.fabric ? -1 : 1
    )
    .slice(0, 4);

  return (
    <SareeDetailView
      saree={saree}
      initialColour={colour}
      relatedSarees={related}
    />
  );
}
