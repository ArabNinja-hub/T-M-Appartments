import { afterEach, describe, expect, it } from "vitest";
import { getSiteUrl } from "@/lib/env";
import {
  addDaysISODate,
  calculateNights,
  escapeHtml,
  isValidISODate,
  sanitizeExternalMapUrl,
  sanitizeGoogleMapsEmbedUrl,
  slugify,
} from "@/lib/utils";

describe("date utilities", () => {
  it("validates real calendar dates including leap years", () => {
    expect(isValidISODate("2028-02-29")).toBe(true);
    expect(isValidISODate("2026-02-29")).toBe(false);
    expect(isValidISODate("2026-02-30")).toBe(false);
    expect(isValidISODate("2026-13-01")).toBe(false);
    expect(isValidISODate("2026-00-10")).toBe(false);
    expect(isValidISODate("12/05/2026")).toBe(false);
    expect(isValidISODate("")).toBe(false);
  });

  it("calculates nights and day offsets across month/year boundaries", () => {
    expect(calculateNights("2026-12-30", "2027-01-02")).toBe(3);
    expect(calculateNights("2026-12-05", "2026-12-05")).toBe(0);
    expect(calculateNights("2026-12-05", "2026-12-01")).toBeLessThan(0);
    expect(addDaysISODate("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDaysISODate("2028-02-28", 1)).toBe("2028-02-29");
  });
});

describe("security & formatting helpers", () => {
  it("allows only https Google Maps embed URLs", () => {
    const valid = "https://www.google.com/maps/embed?pb=!1m18!1m12";
    expect(sanitizeGoogleMapsEmbedUrl(valid)).toBe(valid);
    expect(sanitizeGoogleMapsEmbedUrl("javascript:alert(1)")).toBe("");
    expect(sanitizeGoogleMapsEmbedUrl("https://evil.example/maps/embed?pb=x")).toBe("");
    expect(sanitizeGoogleMapsEmbedUrl("http://www.google.com/maps/embed?pb=x")).toBe("");
    expect(sanitizeGoogleMapsEmbedUrl("")).toBe("");
  });

  it("allows only trusted outbound Google Maps share links", () => {
    expect(sanitizeExternalMapUrl("https://maps.app.goo.gl/abc123")).toContain("maps.app.goo.gl");
    expect(sanitizeExternalMapUrl("https://evil.example/?redirect=maps.app.goo.gl")).toBe("");
    expect(sanitizeExternalMapUrl("data:text/html,<script>alert(1)</script>")).toBe("");
  });

  it("escapes HTML entities in user-supplied email content", () => {
    expect(escapeHtml(`<img src=x onerror="alert('1')">&`)).toBe(
      "&lt;img src=x onerror=&quot;alert(&#039;1&#039;)&quot;&gt;&amp;",
    );
  });

  it("creates clean URL slugs", () => {
    expect(slugify("  T & M Deluxe — Two Bedroom! ")).toBe("t-and-m-deluxe-two-bedroom");
    expect(slugify("---")).toBe("");
  });
});

describe("getSiteUrl", () => {
  const original = process.env.NEXT_PUBLIC_SITE_URL;
  afterEach(() => {
    if (original === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = original;
  });

  it("preserves GitHub Pages project subpaths and strips trailing slashes", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://arabninja-hub.github.io/T-M-Appartments/";
    expect(getSiteUrl()).toBe("https://arabninja-hub.github.io/T-M-Appartments");
    process.env.NEXT_PUBLIC_SITE_URL = "https://stay.example.com/";
    expect(getSiteUrl()).toBe("https://stay.example.com");
    process.env.NEXT_PUBLIC_SITE_URL = "not-a-url";
    expect(getSiteUrl()).toBe("http://localhost:3000");
  });
});
