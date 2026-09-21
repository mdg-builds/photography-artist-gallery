/**
 * One-time migration: shrink oversized images already in Blob storage.
 *
 *   npx tsx scripts/resize-images.ts            # dry run — reports only
 *   npx tsx scripts/resize-images.ts --apply    # back up, resize, re-upload, update DB, delete old blob
 *
 * Originals are downloaded to backups/blob-originals/ before anything is
 * changed, and the old blob is only deleted after the database points at the
 * new one. Images already at or under MAX_DIMENSION / MIN_BYTES are skipped,
 * so the script is safe to re-run.
 */
import { config } from "dotenv";
// Same precedence as `next dev`: .env.local (Vercel-pulled) wins over .env.
config({ path: [".env.local", ".env"], quiet: true });
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { put, del } from "@vercel/blob";
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "../generated/prisma/client.js";

const MAX_DIMENSION = 2400;
const QUALITY = 88;
const MIN_BYTES = 1_000_000;
const BACKUP_DIR = path.join(process.cwd(), "backups", "blob-originals");
const apply = process.argv.includes("--apply");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

type Target = { label: string; folder: string; url: string; save: (newUrl: string) => Promise<unknown> };

async function collectTargets(): Promise<Target[]> {
  const [photos, bios, site] = await Promise.all([
    prisma.photo.findMany(),
    prisma.bio.findMany(),
    prisma.siteContent.findUnique({ where: { id: 1 } }),
  ]);
  const targets: Target[] = [];
  for (const p of photos)
    targets.push({ label: `photo ${p.id} "${p.titleEn}"`, folder: "photos", url: p.imageUrl, save: (u) => prisma.photo.update({ where: { id: p.id }, data: { imageUrl: u } }) });
  for (const b of bios)
    if (b.imageUrl)
      targets.push({ label: `bio ${b.id} "${b.name}"`, folder: "bios", url: b.imageUrl, save: (u) => prisma.bio.update({ where: { id: b.id }, data: { imageUrl: u } }) });
  if (site?.heroImageUrl)
    targets.push({ label: "site hero", folder: "site", url: site.heroImageUrl, save: (u) => prisma.siteContent.update({ where: { id: 1 }, data: { heroImageUrl: u } }) });
  return targets.filter((t) => t.url.includes("blob.vercel-storage.com"));
}

const mb = (n: number) => `${(n / 1024 / 1024).toFixed(1)}MB`;

async function main() {
  console.log(apply ? "APPLY mode" : "DRY RUN (pass --apply to make changes)");
  console.log(`Database host: ${new URL(process.env.DATABASE_URL!).host}\n`);
  await mkdir(BACKUP_DIR, { recursive: true });
  let changed = 0;

  for (const t of await collectTargets()) {
    const res = await fetch(t.url);
    if (!res.ok) { console.log(`✗ ${t.label}: download failed (${res.status})`); continue; }
    const original = Buffer.from(await res.arrayBuffer());
    const meta = await sharp(original).metadata();
    const long = Math.max(meta.width ?? 0, meta.height ?? 0);

    if (original.length < MIN_BYTES && long <= MAX_DIMENSION) {
      console.log(`- ${t.label}: ${mb(original.length)} ${meta.width}x${meta.height} — already fine`);
      continue;
    }

    const resized = await sharp(original)
      .rotate() // apply EXIF orientation, since metadata is stripped below
      .resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: QUALITY, mozjpeg: true })
      .toBuffer();
    console.log(`→ ${t.label}: ${mb(original.length)} ${meta.width}x${meta.height} → ${mb(resized.length)}`);
    if (!apply) continue;

    await writeFile(path.join(BACKUP_DIR, decodeURIComponent(path.basename(new URL(t.url).pathname))), original);
    const blob = await put(`${t.folder}/${randomUUID()}.jpg`, resized, { access: "public", contentType: "image/jpeg" });
    await t.save(blob.url);
    await del(t.url).catch((e) => console.log(`  (old blob not deleted: ${e.message})`));
    changed++;
  }
  console.log(`\n${apply ? `Done. ${changed} image(s) replaced; originals in ${BACKUP_DIR}` : "Dry run complete. Nothing changed."}`);
}

main().finally(() => prisma.$disconnect().then(() => pool.end()));
