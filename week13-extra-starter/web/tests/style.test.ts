import { describe, expect, it } from "vitest";
import rawCss from "../src/style.css?raw";

// Without the /* comments */, so a TODO comment does not count as the fix
const css = rawCss.replace(/\/\*[\s\S]*?\*\//g, "");

// Part D7. jsdom draws nothing, so axe cannot check colours: we compute the contrast ourselves.
// The formula is WCAG's: https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio

function cssVar(name: string): string {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`--${name} must be a colour like #1b1b1f`);
  return m[1]!;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

describe("style.css (D7)", () => {
  it("grey text (--muted) on white has a contrast of at least 4.5:1", () => {
    expect(contrast(cssVar("muted"), cssVar("bg"))).toBeGreaterThanOrEqual(4.5);
  });

  it("grey text (--muted) on the grey page background (--page) has at least 4.5:1", () => {
    expect(contrast(cssVar("muted"), cssVar("page"))).toBeGreaterThanOrEqual(4.5);
  });

  it("the focus ring is not removed", () => {
    expect(css).not.toMatch(/outline:\s*(none|0)\b/);
  });

  it("a keyboard user sees a focus ring (:focus-visible with an outline)", () => {
    expect(css).toMatch(/:focus-visible\s*\{[^}]*outline:\s*\d+px solid/);
  });
});
