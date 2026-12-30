import { afterEach, describe, expect, it } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import axe from "axe-core";
import Notice from "../src/components/Notice.vue";
import { mountApp } from "./helpers";

// axe-core is the engine behind Lighthouse's accessibility score and the axe browser
// extension. Here it checks the HTML that our components render.
// jsdom draws nothing, so colour contrast is checked in style.test.ts and in Lighthouse.

afterEach(() => {
  document.body.innerHTML = "";
});

// Runs axe on the whole page and returns a readable list of problems
async function problems() {
  const results = await axe.run(document.body, { rules: { "color-contrast": { enabled: false } } });
  return results.violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`,
  );
}

describe("axe finds no problems", () => {
  it("on the list page (search form, cards, pager)", async () => {
    await mountApp("/");
    expect(document.querySelectorAll("article")).toHaveLength(3);
    expect(await problems()).toEqual([]);
  });

  it("on a book page", async () => {
    await mountApp("/books/1");
    expect(document.querySelector("h1")?.textContent).toBe("A Gentle Guide to Web Accessibility");
    expect(await problems()).toEqual([]);
  });

  it("on a book page, with the form showing an error", async () => {
    const { w } = await mountApp("/books/1");
    await w.find("form.reserve").trigger("submit");
    await flushPromises();
    expect(document.querySelector(".error")).not.toBeNull();
    expect(await problems()).toEqual([]);
  });

  it("on a notification with its close button", async () => {
    mount(Notice, { props: { message: "Reserved" }, attachTo: document.body });
    expect(await problems()).toEqual([]);
  });
});
