"use client";

import { upload } from "@vercel/blob/client";

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);

const MAX_DIMENSION = 2400;
const JPEG_QUALITY = 0.88;
// Below this, re-encoding costs quality for no meaningful bandwidth win.
const SKIP_RESIZE_BELOW_BYTES = 1_000_000;

/**
 * Downscales large photos (camera originals are often 10MB+) to fit within
 * MAX_DIMENSION on the long side, as JPEG. Returns the original file untouched
 * when it's already small, isn't a resizable still image, or the browser can't
 * decode it — resizing is an optimization, never a reason to fail an upload.
 */
async function downscale(file: File): Promise<File> {
  if (file.size < SKIP_RESIZE_BELOW_BYTES) return file;
  if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) return file;
  try {
    // "from-image" applies EXIF orientation so phone photos don't come out rotated.
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff"; // JPEG has no alpha; avoid black where a PNG was transparent
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[a-zA-Z0-9]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

/**
 * Uploads a file directly from the browser to Blob storage, bypassing this
 * app's own server entirely for the file bytes. Returns the resulting public
 * URL, or null if direct upload isn't available (e.g. local dev with no
 * Blob store configured) — callers should fall back to attaching the raw
 * File to the form and letting the server action handle it in that case.
 *
 * Pass keepOriginal for logos: downscaling re-encodes to JPEG, which would
 * replace a transparent background with white.
 */
export async function tryDirectUpload(file: File, folder: string, { keepOriginal = false } = {}): Promise<string | null> {
  try {
    if (!keepOriginal) file = await downscale(file);
    const match = file.name.match(/\.[a-zA-Z0-9]+$/);
    const ext = match && ALLOWED_EXTENSIONS.has(match[0].toLowerCase()) ? match[0].toLowerCase() : ".jpg";
    const pathname = `${folder}/${crypto.randomUUID()}${ext}`;
    const blob = await upload(pathname, file, {
      access: "public",
      handleUploadUrl: "/api/blob-upload",
    });
    return blob.url;
  } catch {
    return null;
  }
}
