import { describe, expect, it } from "vitest";
import { mount, RouterLinkStub } from "@vue/test-utils";
import BookCard from "../src/components/BookCard.vue";
import { sampleBooks } from "./helpers";

function card() {
  return mount(BookCard, {
    props: { book: sampleBooks[1]! },
    global: { stubs: { RouterLink: RouterLinkStub } },
  });
}

describe("BookCard", () => {
  it("C2: the cover is lazy and has a width and a height (no layout jump)", () => {
    const img = card().find("img");
    expect(img.attributes("loading")).toBe("lazy");
    expect(img.attributes("width")).toBe("120");
    expect(img.attributes("height")).toBe("180");
  });

  it("D2: the cover has an alt attribute", () => {
    expect(card().find("img").attributes()).toHaveProperty("alt");
  });

  it("D5: the title is an h2 (one level below the page's h1)", () => {
    expect(card().find("h2").text()).toBe("Moonlight over the Mekong");
    expect(card().find("h4").exists()).toBe(false);
  });

  it("D6: the title is a real link to the book page", () => {
    const link = card().findComponent(RouterLinkStub);
    expect(link.exists()).toBe(true);
    expect(link.props("to")).toBe("/books/2");
    expect(link.text()).toBe("Moonlight over the Mekong");
  });
});
