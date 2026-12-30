import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import Notice from "../src/components/Notice.vue";

describe("Notice", () => {
  it("D3: the close button has a name a screen reader can say", () => {
    const button = mount(Notice, { props: { message: "Reserved" } }).find("button");
    const name = button.attributes("aria-label") ?? button.text();
    expect(name.trim().toLowerCase()).toContain("close");
  });

  it("D3: the icon itself is hidden from screen readers", () => {
    const svg = mount(Notice, { props: { message: "Reserved" } }).find("svg");
    expect(svg.attributes("aria-hidden")).toBe("true");
  });

  it("tells the page when it is closed", async () => {
    const w = mount(Notice, { props: { message: "Reserved" } });
    await w.find("button").trigger("click");
    expect(w.emitted("close")).toHaveLength(1);
  });
});
