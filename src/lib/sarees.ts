import { createClient } from "@/lib/supabase/server";
import type { Saree } from "@/lib/types";

export async function getAllSarees(): Promise<Saree[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sarees")
    .select(
      `
      id,
      slug,
      name,
      fabric,
      description,
      weave_notes,
      price_inr,
      is_featured,
      is_sold_out,
      created_at,
      updated_at,
      saree_variants (
        id,
        saree_id,
        colour_name,
        colour_hex,
        image_url,
        image_path,
        is_sold_out,
        display_order,
        created_at,
        updated_at
      )
    `
    )
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load sarees:", error.message);
    return [];
  }

  return ((data ?? []) as Saree[]).map((saree) => ({
    ...saree,
    saree_variants: [...(saree.saree_variants ?? [])].sort(
      (a, b) => a.display_order - b.display_order
    ),
  }));
}

export async function getFeaturedSarees(): Promise<Saree[]> {
  const all = await getAllSarees();
  const featured = all.filter((s) => s.is_featured);
  return (featured.length > 0 ? featured : all).slice(0, 4);
}

export async function getSareeBySlugOrId(slugOrId: string): Promise<Saree | null> {
  const supabase = await createClient();
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      slugOrId
    );

  const query = supabase
    .from("sarees")
    .select(
      `
      id,
      slug,
      name,
      fabric,
      description,
      weave_notes,
      price_inr,
      is_featured,
      is_sold_out,
      created_at,
      updated_at,
      saree_variants (
        id,
        saree_id,
        colour_name,
        colour_hex,
        image_url,
        image_path,
        is_sold_out,
        display_order,
        created_at,
        updated_at
      )
    `
    )
    .eq(isUuid ? "id" : "slug", slugOrId)
    .maybeSingle();

  const { data, error } = await query;

  if (error || !data) {
    return null;
  }

  const saree = data as Saree;
  return {
    ...saree,
    saree_variants: [...(saree.saree_variants ?? [])].sort(
      (a, b) => a.display_order - b.display_order
    ),
  };
}
