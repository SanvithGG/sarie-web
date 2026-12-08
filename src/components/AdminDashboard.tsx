"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { compressToWebP } from "@/lib/image-compress";
import {
  formatInr,
  SAREE_FABRICS,
  type Saree,
} from "@/lib/types";

interface VariantDraft {
  id?: string;
  colour_name: string;
  colour_hex: string;
  image_url: string;
  image_path: string | null;
  is_sold_out: boolean;
  sizeKb?: number;
  uploading?: boolean;
}

interface AdminDashboardProps {
  initialSarees: Saree[];
  adminEmail: string;
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function makeSlugWithFallback(slugValue: string, nameValue: string): string {
  return toSlug(slugValue || nameValue) || `saree-${Date.now()}`;
}

function emptyVariant(): VariantDraft {
  return {
    colour_name: "",
    colour_hex: "#8E1B2B",
    image_url: "",
    image_path: null,
    is_sold_out: false,
  };
}

export function AdminDashboard({
  initialSarees,
  adminEmail,
}: AdminDashboardProps) {
  const router = useRouter();
  const supabase = createClient();

  const [sarees, setSarees] = useState<Saree[]>(initialSarees);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Saree form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [fabric, setFabric] = useState<string>(SAREE_FABRICS[0]);
  const [priceInr, setPriceInr] = useState("14500");
  const [description, setDescription] = useState("");
  const [weaveNotes, setWeaveNotes] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isSoldOut, setIsSoldOut] = useState(false);
  const [variants, setVariants] = useState<VariantDraft[]>([emptyVariant()]);
  const [removedVariantIds, setRemovedVariantIds] = useState<string[]>([]);

  // Delete confirmation dialog
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const [pendingDelete, setPendingDelete] = useState<Saree | null>(null);

  const reloadFromDb = async () => {
    const { data, error } = await supabase
      .from("sarees")
      .select(
        `
        id, slug, name, fabric, description, weave_notes,
        price_inr, is_featured, is_sold_out, created_at, updated_at,
        saree_variants (
          id, saree_id, colour_name, colour_hex, image_url, image_path,
          is_sold_out, display_order, created_at, updated_at
        )
      `
      )
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (!error && data) {
      const normalized = (data as Saree[]).map((s) => ({
        ...s,
        saree_variants: [...(s.saree_variants ?? [])].sort(
          (a, b) => a.display_order - b.display_order
        ),
      }));
      setSarees(normalized);
    }
    router.refresh();
  };

  const openAddForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setSlugTouched(false);
    setFabric(SAREE_FABRICS[0]);
    setPriceInr("14500");
    setDescription("");
    setWeaveNotes("");
    setIsFeatured(false);
    setIsSoldOut(false);
    setVariants([emptyVariant()]);
    setRemovedVariantIds([]);
    setErrorMsg(null);
    setShowForm(true);
  };

  const openEditForm = (saree: Saree) => {
    setEditingId(saree.id);
    setName(saree.name);
    setSlug(saree.slug);
    setSlugTouched(true);
    setFabric(saree.fabric);
    setPriceInr(String(saree.price_inr));
    setDescription(saree.description);
    setWeaveNotes(saree.weave_notes);
    setIsFeatured(saree.is_featured);
    setIsSoldOut(saree.is_sold_out);
    setVariants(
      saree.saree_variants.length > 0
        ? saree.saree_variants.map((v) => ({
            id: v.id,
            colour_name: v.colour_name,
            colour_hex: v.colour_hex,
            image_url: v.image_url,
            image_path: v.image_path,
            is_sold_out: v.is_sold_out,
          }))
        : [emptyVariant()]
    );
    setRemovedVariantIds([]);
    setErrorMsg(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUploadVariantPhoto = async (index: number, file: File) => {
    setErrorMsg(null);
    setVariants((prev) =>
      prev.map((v, idx) => (idx === index ? { ...v, uploading: true } : v))
    );

    try {
      const compressed = await compressToWebP(file);
      const storagePath = `sarees/${compressed.fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("saree-photos")
        .upload(storagePath, compressed.blob, {
          contentType: "image/webp",
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("saree-photos").getPublicUrl(storagePath);

      setVariants((prev) =>
        prev.map((v, idx) =>
          idx === index
            ? {
                ...v,
                image_url: publicUrl,
                image_path: storagePath,
                sizeKb: compressed.sizeKb,
                uploading: false,
              }
            : v
        )
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to upload WebP photo";
      setErrorMsg(msg);
      setVariants((prev) =>
        prev.map((v, idx) => (idx === index ? { ...v, uploading: false } : v))
      );
    }
  };

  const handleSaveSaree = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    const parsedPrice = Number.parseInt(priceInr, 10);
    if (!name.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMsg("Please enter a valid saree name and price in INR.");
      return;
    }

    const validVariants = variants.filter(
      (v) => v.colour_name.trim() && v.image_url.trim()
    );
    if (validVariants.length === 0) {
      setErrorMsg(
        "Please add at least one colour variant with a colour name and uploaded photo."
      );
      return;
    }

    setSaving(true);
    try {
      const finalSlug = makeSlugWithFallback(slug, name);

      let sareeId = editingId;

      if (editingId) {
        const { error: updateErr } = await supabase
          .from("sarees")
          .update({
            name: name.trim(),
            slug: finalSlug,
            fabric,
            price_inr: parsedPrice,
            description: description.trim(),
            weave_notes: weaveNotes.trim(),
            is_featured: isFeatured,
            is_sold_out: isSoldOut,
          })
          .eq("id", editingId);

        if (updateErr) throw updateErr;
      } else {
        const { data: inserted, error: insertErr } = await supabase
          .from("sarees")
          .insert({
            name: name.trim(),
            slug: finalSlug,
            fabric,
            price_inr: parsedPrice,
            description: description.trim(),
            weave_notes: weaveNotes.trim(),
            is_featured: isFeatured,
            is_sold_out: isSoldOut,
          })
          .select("id")
          .single();

        if (insertErr || !inserted) throw insertErr;
        sareeId = inserted.id;
      }

      if (!sareeId) throw new Error("Missing saree ID after save");

      // Delete removed variants
      if (removedVariantIds.length > 0) {
        const { error: delVarErr } = await supabase
          .from("saree_variants")
          .delete()
          .in("id", removedVariantIds);
        if (delVarErr) throw delVarErr;
      }

      // Upsert current variants
      for (let i = 0; i < validVariants.length; i++) {
        const v = validVariants[i];
        if (v.id) {
          const { error: vUpdateErr } = await supabase
            .from("saree_variants")
            .update({
              colour_name: v.colour_name.trim(),
              colour_hex: v.colour_hex,
              image_url: v.image_url,
              image_path: v.image_path,
              is_sold_out: v.is_sold_out,
              display_order: i,
            })
            .eq("id", v.id);
          if (vUpdateErr) throw vUpdateErr;
        } else {
          const { error: vInsertErr } = await supabase
            .from("saree_variants")
            .insert({
              saree_id: sareeId,
              colour_name: v.colour_name.trim(),
              colour_hex: v.colour_hex,
              image_url: v.image_url,
              image_path: v.image_path,
              is_sold_out: v.is_sold_out,
              display_order: i,
            });
          if (vInsertErr) throw vInsertErr;
        }
      }

      await reloadFromDb();
      setShowForm(false);
      setEditingId(null);
      setStatusMsg(
        editingId ? `Updated "${name.trim()}".` : `Added "${name.trim()}".`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not save saree."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleSareeSoldOut = async (saree: Saree) => {
    setErrorMsg(null);
    const nextSold = !saree.is_sold_out;
    const { error } = await supabase
      .from("sarees")
      .update({ is_sold_out: nextSold })
      .eq("id", saree.id);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setStatusMsg(
      `${saree.name} marked as ${nextSold ? "Sold Out" : "In Stock"}.`
    );
    await reloadFromDb();
  };

  const toggleVariantSoldOut = async (
    sareeName: string,
    variantId: string,
    currentSold: boolean
  ) => {
    setErrorMsg(null);
    const nextSold = !currentSold;
    const { error } = await supabase
      .from("saree_variants")
      .update({ is_sold_out: nextSold })
      .eq("id", variantId);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setStatusMsg(
      `Updated shade status on ${sareeName} to ${
        nextSold ? "Sold Out" : "Available"
      }.`
    );
    await reloadFromDb();
  };

  const confirmDeleteSaree = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    deleteDialogRef.current?.close();
    setPendingDelete(null);

    const { error } = await supabase
      .from("sarees")
      .delete()
      .eq("id", target.id);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    // Clean up Storage photos if stored under saree-photos
    const paths = target.saree_variants
      .map((v) => v.image_path)
      .filter((p): p is string => Boolean(p));
    if (paths.length > 0) {
      await supabase.storage.from("saree-photos").remove(paths);
    }

    setStatusMsg(`Deleted "${target.name}".`);
    await reloadFromDb();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5dac9] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8e1b2b]">
            Atelier Inventory
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1f1916]">
            Manage Sarees &amp; Shades
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#5f544d]">
            Signed in as <strong className="text-[#1f1916]">{adminEmail}</strong>{" "}
            · Photos auto-optimize to WebP (~200 KB) in Supabase Storage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#8e1b2b] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#6d1320]"
          >
            + Add New Saree
          </button>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[#d6c7b2] bg-[#fffdf9] px-4 py-2 text-sm font-medium text-[#1f1916] hover:bg-[#f2eadf]"
            >
              Sign Out
            </button>
          </form>
        </div>
      </header>

      {statusMsg && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-[#245c43]/30 bg-[#245c43]/10 px-4 py-3 text-sm font-medium text-[#1b4733]"
        >
          {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl border border-[#8e1b2b]/40 bg-[#8e1b2b]/10 px-4 py-3 text-sm font-medium text-[#6d1320]"
        >
          {errorMsg}
        </div>
      )}

      {/* Add / Edit Saree Form */}
      {showForm && (
        <section
          aria-labelledby="saree-form-heading"
          className="rounded-3xl border border-[#d6c7b2] bg-[#fffdf9] p-5 sm:p-8 shadow-sm space-y-6"
        >
          <div className="flex items-center justify-between gap-4 border-b border-[#e5dac9] pb-4">
            <h2
              id="saree-form-heading"
              className="font-serif text-2xl sm:text-3xl font-semibold text-[#1f1916]"
            >
              {editingId ? "Edit Saree" : "Add New Saree"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[40px] rounded-full border border-[#d6c7b2] px-4 text-xs font-semibold text-[#5f544d] hover:text-[#1f1916]"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSaveSaree} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="saree-name"
                  className="block text-sm font-medium text-[#1f1916]"
                >
                  Saree Name *
                </label>
                <input
                  id="saree-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setName(val);
                    if (!slugTouched) setSlug(toSlug(val));
                  }}
                  placeholder="e.g. Kanjeevaram Zari Bridal"
                  className="w-full min-h-[46px] rounded-xl border border-[#d6c7b2] bg-[#faf6f0] px-3.5 py-2 text-base"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="saree-slug"
                  className="block text-sm font-medium text-[#1f1916]"
                >
                  URL Slug *
                </label>
                <input
                  id="saree-slug"
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(toSlug(e.target.value));
                  }}
                  placeholder="kanjeevaram-zari-bridal"
                  className="w-full min-h-[46px] rounded-xl border border-[#d6c7b2] bg-[#faf6f0] px-3.5 py-2 text-base"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="saree-fabric"
                  className="block text-sm font-medium text-[#1f1916]"
                >
                  Fabric *
                </label>
                <select
                  id="saree-fabric"
                  value={fabric}
                  onChange={(e) => setFabric(e.target.value)}
                  className="w-full min-h-[46px] rounded-xl border border-[#d6c7b2] bg-[#faf6f0] px-3.5 py-2 text-base"
                >
                  {SAREE_FABRICS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="saree-price"
                  className="block text-sm font-medium text-[#1f1916]"
                >
                  Price (INR ₹) *
                </label>
                <input
                  id="saree-price"
                  type="text"
                  inputMode="numeric"
                  pattern="\d+"
                  required
                  value={priceInr}
                  onChange={(e) =>
                    setPriceInr(e.target.value.replace(/[^\d]/g, ""))
                  }
                  className="w-full min-h-[46px] rounded-xl border border-[#d6c7b2] bg-[#faf6f0] px-3.5 py-2 text-base tabular-nums"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="saree-desc"
                  className="block text-sm font-medium text-[#1f1916]"
                >
                  Description
                </label>
                <textarea
                  id="saree-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe motifs, zari border, pallu craftsmanship, and occasion..."
                  className="w-full rounded-xl border border-[#d6c7b2] bg-[#faf6f0] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="saree-notes"
                  className="block text-sm font-medium text-[#1f1916]"
                >
                  Weave &amp; Care Notes
                </label>
                <textarea
                  id="saree-notes"
                  rows={3}
                  value={weaveNotes}
                  onChange={(e) => setWeaveNotes(e.target.value)}
                  placeholder="6.2m with 0.85m running unstitched blouse piece. Pure mulberry silk..."
                  className="w-full rounded-xl border border-[#d6c7b2] bg-[#faf6f0] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#1f1916]">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-5 w-5 accent-[#8e1b2b]"
                />
                <span>Feature on Home Page</span>
              </label>

              <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#1f1916]">
                <input
                  type="checkbox"
                  checked={isSoldOut}
                  onChange={(e) => setIsSoldOut(e.target.checked)}
                  className="h-5 w-5 accent-[#8e1b2b]"
                />
                <span>Mark Entire Saree Sold Out</span>
              </label>
            </div>

            {/* Colour Variants Builder */}
            <fieldset className="space-y-4 rounded-2xl border border-[#e5dac9] bg-[#faf6f0]/70 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <legend className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1f1916]">
                  Colour Variants &amp; WebP Photos
                </legend>
                <button
                  type="button"
                  onClick={() =>
                    setVariants((prev) => [...prev, emptyVariant()])
                  }
                  className="min-h-[38px] rounded-full border border-[#8e1b2b] px-3.5 py-1 text-xs font-semibold text-[#8e1b2b] hover:bg-[#8e1b2b] hover:text-white transition-colors"
                >
                  + Add Colour Variant
                </button>
              </div>

              <div className="space-y-4">
                {variants.map((variant, idx) => (
                  <div
                    key={variant.id ?? `new-${idx}`}
                    className="grid gap-4 rounded-2xl border border-[#e5dac9] bg-[#fffdf9] p-4 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="sm:col-span-3 space-y-1">
                      <label
                        htmlFor={`var-name-${idx}`}
                        className="block text-xs font-medium text-[#5f544d]"
                      >
                        Colour Name *
                      </label>
                      <input
                        id={`var-name-${idx}`}
                        type="text"
                        required
                        value={variant.colour_name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setVariants((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, colour_name: val } : item
                            )
                          );
                        }}
                        placeholder="e.g. Sindoor Crimson"
                        className="w-full min-h-[42px] rounded-lg border border-[#d6c7b2] bg-[#faf6f0] px-3 text-sm"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1">
                      <label
                        htmlFor={`var-hex-${idx}`}
                        className="block text-xs font-medium text-[#5f544d]"
                      >
                        Swatch Hex
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id={`var-hex-${idx}`}
                          type="color"
                          value={variant.colour_hex}
                          onChange={(e) => {
                            const val = e.target.value;
                            setVariants((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, colour_hex: val } : item
                              )
                            );
                          }}
                          className="h-10 w-10 rounded border border-[#d6c7b2] bg-transparent p-0.5 cursor-pointer"
                        />
                        <span className="text-xs font-mono text-[#5f544d]">
                          {variant.colour_hex}
                        </span>
                      </div>
                    </div>

                    <div className="sm:col-span-4 space-y-1">
                      <label
                        htmlFor={`var-photo-${idx}`}
                        className="block text-xs font-medium text-[#5f544d]"
                      >
                        Photo (auto-compressed WebP ~200 KB) *
                      </label>
                      <div className="flex items-center gap-3">
                        {variant.image_url && (
                          <img
                            src={variant.image_url}
                            alt={variant.colour_name || "Variant preview"}
                            width={48}
                            height={64}
                            className="h-14 w-11 rounded-lg object-cover border border-[#e5dac9] shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0 space-y-1">
                          <input
                            id={`var-photo-${idx}`}
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUploadVariantPhoto(idx, file);
                            }}
                            className="block w-full text-xs text-[#5f544d] file:mr-2 file:rounded-full file:border-0 file:bg-[#f2eadf] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#1f1916]"
                          />
                          {variant.uploading && (
                            <p className="text-[11px] text-[#8e1b2b]">
                              Compressing to WebP &amp; uploading...
                            </p>
                          )}
                          {variant.sizeKb && !variant.uploading && (
                            <p className="text-[11px] text-[#245c43] font-medium">
                              Uploaded WebP ({variant.sizeKb} KB)
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="sm:col-span-3 flex items-center justify-between sm:justify-end gap-3">
                      <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1f1916]">
                        <input
                          type="checkbox"
                          checked={variant.is_sold_out}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setVariants((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, is_sold_out: checked }
                                  : item
                              )
                            );
                          }}
                          className="h-4 w-4 accent-[#8e1b2b]"
                        />
                        <span>Sold out</span>
                      </label>

                      {variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const target = variants[idx];
                            if (target?.id) {
                              setRemovedVariantIds((r) => [
                                ...r,
                                target.id as string,
                              ]);
                            }
                            setVariants((prev) =>
                              prev.filter((_, i) => i !== idx)
                            );
                          }}
                          className="min-h-[36px] rounded-full px-3 text-xs font-semibold text-[#8e1b2b] hover:bg-[#8e1b2b]/10"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="min-h-[46px] rounded-full border border-[#d6c7b2] px-5 py-2.5 text-sm font-medium text-[#1f1916]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || variants.some((v) => v.uploading)}
                className="min-h-[46px] rounded-full bg-[#8e1b2b] px-7 py-2.5 text-sm font-semibold text-white hover:bg-[#6d1320] disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Save Saree Changes"
                  : "Publish Saree"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Inventory List */}
      <section aria-labelledby="inventory-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2
            id="inventory-heading"
            className="font-serif text-2xl font-semibold text-[#1f1916]"
          >
            Current Catalogue ({sarees.length})
          </h2>
        </div>

        <div className="space-y-4">
          {sarees.map((saree) => {
            const leadImg = saree.saree_variants[0]?.image_url;
            return (
              <article
                key={saree.id}
                className="rounded-2xl border border-[#e5dac9] bg-[#fffdf9] p-4 sm:p-5 shadow-2xs flex flex-col gap-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {leadImg ? (
                      <img
                        src={leadImg}
                        alt={saree.name}
                        width={72}
                        height={96}
                        loading="lazy"
                        decoding="async"
                        className={`h-24 w-18 rounded-xl object-cover border border-[#e5dac9] shrink-0 ${
                          saree.is_sold_out ? "grayscale opacity-75" : ""
                        }`}
                      />
                    ) : (
                      <div className="h-24 w-18 rounded-xl bg-[#f2eadf] shrink-0" />
                    )}

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-xl font-semibold text-[#1f1916]">
                          <Link
                            href={`/sarees/${saree.slug}`}
                            className="hover:text-[#8e1b2b] hover:underline"
                          >
                            {saree.name}
                          </Link>
                        </h3>
                        {saree.is_featured && (
                          <span className="rounded-full bg-[#e5cc96]/50 px-2.5 py-0.5 text-[11px] font-semibold text-[#1f1916]">
                            Featured
                          </span>
                        )}
                        {saree.is_sold_out && (
                          <span className="rounded-full bg-[#1f1916] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
                            Sold Out
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#5f544d]">
                        {saree.fabric} ·{" "}
                        <strong className="text-[#1f1916] tabular-nums">
                          {formatInr(saree.price_inr)}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSareeSoldOut(saree)}
                      className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors ${
                        saree.is_sold_out
                          ? "border-[#245c43] bg-[#245c43]/10 text-[#245c43] hover:bg-[#245c43] hover:text-white"
                          : "border-[#1f1916]/30 bg-[#faf6f0] text-[#1f1916] hover:bg-[#1f1916] hover:text-white"
                      }`}
                    >
                      {saree.is_sold_out ? "Restock Saree" : "Mark Sold Out"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditForm(saree)}
                      className="min-h-[40px] rounded-full border border-[#d6c7b2] bg-[#fffdf9] px-4 py-1.5 text-xs font-semibold text-[#1f1916] hover:bg-[#f2eadf]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPendingDelete(saree);
                        deleteDialogRef.current?.showModal();
                      }}
                      className="min-h-[40px] rounded-full border border-[#8e1b2b]/30 px-4 py-1.5 text-xs font-semibold text-[#8e1b2b] hover:bg-[#8e1b2b] hover:text-white transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {/* Per-variant quick sold-out toggles */}
                {saree.saree_variants.length > 0 && (
                  <div className="flex flex-wrap gap-2 border-t border-[#e5dac9]/70 pt-3">
                    {saree.saree_variants.map((variant) => (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() =>
                          toggleVariantSoldOut(
                            saree.name,
                            variant.id,
                            variant.is_sold_out
                          )
                        }
                        title="Click to toggle shade sold-out status"
                        className={`inline-flex min-h-[34px] items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          variant.is_sold_out
                            ? "border-[#8e1b2b]/40 bg-[#8e1b2b]/10 text-[#6d1320] line-through"
                            : "border-[#e5dac9] bg-[#faf6f0] text-[#1f1916] hover:border-[#b68938]"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-3 w-3 rounded-full border border-black/20"
                          style={{ backgroundColor: variant.colour_hex }}
                        />
                        <span>{variant.colour_name}</span>
                        <span className="text-[10px] no-underline opacity-75">
                          {variant.is_sold_out ? "Sold out" : "In stock"}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Native Confirm Delete Dialog */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="delete-dialog-title"
        className="m-auto w-[min(92dvw,26rem)] rounded-3xl border border-[#e5dac9] bg-[#fffdf9] p-6 shadow-2xl backdrop:bg-black/50"
      >
        <h2
          id="delete-dialog-title"
          className="font-serif text-2xl font-semibold text-[#1f1916]"
        >
          Remove saree from catalogue?
        </h2>
        <p className="mt-2 text-sm text-[#5f544d]">
          This permanently removes{" "}
          <strong className="text-[#1f1916]">{pendingDelete?.name}</strong> and
          all its colour variants.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              deleteDialogRef.current?.close();
              setPendingDelete(null);
            }}
            className="min-h-[44px] rounded-full border border-[#d6c7b2] px-5 text-sm font-medium text-[#1f1916]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmDeleteSaree}
            className="min-h-[44px] rounded-full bg-[#8e1b2b] px-5 text-sm font-semibold text-white hover:bg-[#6d1320]"
          >
            Delete Saree
          </button>
        </div>
      </dialog>
    </div>
  );
}
