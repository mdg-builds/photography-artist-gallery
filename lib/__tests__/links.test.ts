import { describe, expect, it } from "vitest";
import { mapsUrl, normalizeHttpUrl } from "../links";

describe("normalizeHttpUrl", () => {
  it("keeps valid http(s) links", () => {
    expect(normalizeHttpUrl("https://example.org/donate?id=1")).toBe("https://example.org/donate?id=1");
    expect(normalizeHttpUrl("http://example.org/")).toBe("http://example.org/");
  });
  it("adds https:// when the scheme is missing", () => {
    expect(normalizeHttpUrl("  www.paypal.com/donate ")).toBe("https://www.paypal.com/donate");
  });
  it("rejects dangerous or malformed links", () => {
    for (const bad of ["javascript:alert(1)", "data:text/html,x", "mailto:a@b.co", "not a link", "donate", "https://user:pw@example.org", ""]) {
      expect(normalizeHttpUrl(bad), bad).toBeNull();
    }
  });
});

describe("mapsUrl", () => {
  it("encodes the venue and address, skipping blanks", () => {
    expect(mapsUrl("Café #1", "10 Main St & 2nd, Durham")).toBe(
      "https://www.google.com/maps/search/?api=1&query=Caf%C3%A9%20%231%2C%2010%20Main%20St%20%26%202nd%2C%20Durham",
    );
    expect(mapsUrl("", "10 Main St")).toBe("https://www.google.com/maps/search/?api=1&query=10%20Main%20St");
  });
});
