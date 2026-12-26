/**
 * Normalizes a link typed by an admin into an absolute http(s) URL, adding
 * https:// when the scheme was left out. Returns null for anything that isn't
 * a plain web address, so javascript: and similar never reach an href.
 */
export function normalizeHttpUrl(input: string): string | null {
  const value = input.trim();
  if (!value || /\s/.test(value)) return null;
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(value) && !/^[^/:]+\.[^/:]+:\d+/.test(value);
  try {
    const url = new URL(hasScheme ? value : `https://${value}`);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.username || url.password || !url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Google Maps search link for a place; opens the maps app on phones. */
export function mapsUrl(venue: string, address: string): string {
  const query = [venue, address].map((s) => s.trim()).filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
