"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { normalizeHttpUrl } from "@/lib/links";
import { requireAdmin } from "@/lib/require-admin";
import { saveImage, removeImage } from "@/lib/storage";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "@/lib/upload-limits";

export type SponsorFormState = { ok: true } | { error: string } | undefined;

function revalidateSponsors() {
  revalidatePath("/admin/sponsors");
  revalidatePath("/");
}

export async function saveSponsor(_prev: SponsorFormState, formData: FormData): Promise<SponsorFormState> {
  await requireAdmin();

  const id = String(formData.get("id") || "") || null;
  const name = String(formData.get("name") || "").trim();
  const rawLink = String(formData.get("linkUrl") || "").trim();
  const linkUrl = rawLink ? normalizeHttpUrl(rawLink) : null;
  const directUrl = String(formData.get("imageUrl") || "").trim() || null;
  const raw = formData.get("image");
  const logoFile = !directUrl && raw instanceof File && raw.size > 0 ? raw : null;

  if (!name) return { error: "Name is required." };
  if (rawLink && !linkUrl) return { error: "That website doesn't look valid. Use something like https://example.com." };
  if (!id && !directUrl && !logoFile) return { error: "Choose a logo to upload." };
  if (logoFile && logoFile.size > MAX_UPLOAD_BYTES) {
    return { error: `That logo is too large (${(logoFile.size / 1024 / 1024).toFixed(1)}MB). Please use one under ${MAX_UPLOAD_MB}MB.` };
  }

  if (id) {
    const existing = await prisma.sponsor.findUnique({ where: { id } });
    if (!existing) return { error: "That sponsor no longer exists." };
    const newLogo = directUrl ?? (logoFile ? await saveImage(logoFile, "sponsors") : null);
    await prisma.sponsor.update({ where: { id }, data: { name, linkUrl, logoUrl: newLogo ?? existing.logoUrl } });
    if (newLogo) await removeImage(existing.logoUrl);
  } else {
    const logoUrl = directUrl ?? (await saveImage(logoFile!, "sponsors"));
    const maxOrder = await prisma.sponsor.aggregate({ _max: { order: true } });
    await prisma.sponsor.create({ data: { name, linkUrl, logoUrl, order: (maxOrder._max.order ?? -1) + 1 } });
  }

  revalidateSponsors();
  return { ok: true };
}

export async function deleteSponsor(id: string) {
  await requireAdmin();
  const existing = await prisma.sponsor.findUnique({ where: { id } });
  if (!existing) return;
  await prisma.sponsor.delete({ where: { id } });
  await removeImage(existing.logoUrl);
  revalidateSponsors();
}

export async function reorderSponsor(id: string, direction: "up" | "down") {
  await requireAdmin();
  const sponsors = await prisma.sponsor.findMany({ orderBy: { order: "asc" } });
  const idx = sponsors.findIndex((s) => s.id === id);
  if (idx === -1) return;
  const swapWith = direction === "up" ? idx - 1 : idx + 1;
  if (swapWith < 0 || swapWith >= sponsors.length) return;
  const a = sponsors[idx];
  const b = sponsors[swapWith];
  await prisma.$transaction([
    prisma.sponsor.update({ where: { id: a.id }, data: { order: b.order } }),
    prisma.sponsor.update({ where: { id: b.id }, data: { order: a.order } }),
  ]);
  revalidateSponsors();
}
