"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { normalizeHttpUrl } from "@/lib/links";
import { requireAdmin } from "@/lib/require-admin";

export type EventFormState = { ok: true } | { error: string } | undefined;

export async function saveEvent(_prev: EventFormState, formData: FormData): Promise<EventFormState> {
  await requireAdmin();

  const text = (key: string) => String(formData.get(key) || "").trim();
  const rawDonateUrl = text("donateUrl");
  const donateUrl = rawDonateUrl ? normalizeHttpUrl(rawDonateUrl) : null;
  if (rawDonateUrl && !donateUrl) {
    return { error: "That donation link doesn't look valid. Use something like https://example.com/donate." };
  }

  const data = {
    eventVenue: text("eventVenue"),
    eventAddress: text("eventAddress"),
    eventWhenEn: text("eventWhenEn"),
    eventWhenEs: text("eventWhenEs"),
    eventHoursEn: text("eventHoursEn"),
    eventHoursEs: text("eventHoursEs"),
    donateUrl,
    donateTextEn: text("donateTextEn"),
    donateTextEs: text("donateTextEs"),
  };
  if (!data.eventAddress && (data.eventVenue || data.eventWhenEn || data.eventWhenEs || data.eventHoursEn || data.eventHoursEs)) {
    return { error: "Add the event address too: the “Visit the exhibition” button only appears once it has one." };
  }

  await prisma.siteContent.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data });

  // The donate button sits in the navigation of every public page.
  revalidatePath("/", "layout");
  return { ok: true };
}
