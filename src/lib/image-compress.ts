"use client";

export interface CompressedWebPResult {
  blob: Blob;
  fileName: string;
  sizeKb: number;
  width: number;
  height: number;
}

/**
 * Compresses an image File in the browser into WebP targeting ~200 KB.
 */
export async function compressToWebP(
  file: File,
  targetBytes = 200 * 1024
): Promise<CompressedWebPResult> {
  const bitmap = await createImageBitmap(file);
  const maxDimension = 1200;

  let width = bitmap.width;
  let height = bitmap.height;
  if (width > maxDimension || height > maxDimension) {
    const scale = Math.min(maxDimension / width, maxDimension / height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Canvas 2D context unavailable");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const toBlobAtQuality = (q: number) =>
    new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("WebP encoding failed"))),
        "image/webp",
        q
      );
    });

  let low = 0.45;
  let high = 0.92;
  let bestBlob = await toBlobAtQuality(0.8);

  // Binary search quality to land close to ~200 KB
  for (let i = 0; i < 6; i++) {
    const mid = (low + high) / 2;
    const candidate = await toBlobAtQuality(mid);
    bestBlob = candidate;
    if (candidate.size > targetBytes) {
      high = mid;
    } else {
      low = mid;
    }
  }

  // If still above 260 KB, step down dimensions slightly
  if (bestBlob.size > 260 * 1024) {
    const shrink = Math.sqrt(targetBytes / bestBlob.size);
    const w2 = Math.max(480, Math.round(width * shrink));
    const h2 = Math.max(640, Math.round(height * shrink));
    canvas.width = w2;
    canvas.height = h2;
    const bitmap2 = await createImageBitmap(file);
    const ctx2 = canvas.getContext("2d");
    if (ctx2) {
      ctx2.drawImage(bitmap2, 0, 0, w2, h2);
    }
    bitmap2.close();
    bestBlob = await toBlobAtQuality(0.78);
    width = w2;
    height = h2;
  }

  const baseName = file.name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return {
    blob: bestBlob,
    fileName: `${baseName || "saree"}-${Date.now()}.webp`,
    sizeKb: Math.round(bestBlob.size / 1024),
    width,
    height,
  };
}
