import { afterEach, describe, expect, it } from "vitest";
import { flushPromises } from "@vue/test-utils";
import { defaultRoutes, mountApp, pageOf, sampleBooks } from "./helpers";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("BooksPage", () => {
  it("shows the books and how many were found", async () => {
    const { w } = await mountApp("/");
    expect(w.findAll(".card")).toHaveLength(3);
    expect(w.find(".count").text()).toBe("50,000 books found");
  });

  it("D9: the count is a status message, so a screen reader reads it after each search", async () => {
    const { w } = await mountApp("/");
    const count = w.find(".count");
    const live = count.attributes("role") === "status" || count.attributes("aria-live") === "polite";
    expect(live).toBe(true);
  });

  it("searches with the title and the genre", async () => {
    const { w, calls } = await mountApp("/", {
      ...defaultRoutes,
      "GET /books?q=moon&genre=Fiction": pageOf([sampleBooks[1]!]),
    });
    await w.find("input").setValue("moon");
    await w.find("select").setValue("Fiction");
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(calls.at(-1)?.path).toBe("/books?q=moon&genre=Fiction");
    expect(w.find(".count").text()).toBe("1 book found");
  });
});
