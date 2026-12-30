import { describe, expect, it } from "vitest";
// ?raw: Vite gives the file's text instead of running it
import indexHtml from "../index.html?raw";

// Part D1: what the browser, search engines and screen readers read before the app starts
describe("index.html (D1)", () => {
  const doc = new DOMParser().parseFromString(indexHtml, "text/html");

  it("says the page is in English (lang)", () => {
    expect(doc.documentElement.getAttribute("lang")).toBe("en");
  });

  it("has a real title, not the Vite default", () => {
    expect(doc.title).toBe("Campus Library");
  });

  it("has a description of at least 50 characters, for search engines", () => {
    const content = doc.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";
    expect(content.length).toBeGreaterThanOrEqual(50);
  });
});
