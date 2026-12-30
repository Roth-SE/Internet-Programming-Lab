import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import SearchBar from "../src/components/SearchBar.vue";
import { genres } from "./helpers";

function bar() {
  return mount(SearchBar, { props: { genres, q: "", genre: "" } });
}

// The label of a field: <label for="the field's id">
function labelOf(w: ReturnType<typeof bar>, selector: string) {
  const id = w.find(selector).attributes("id");
  if (!id) return undefined;
  return w.find(`label[for="${id}"]`).exists() ? w.find(`label[for="${id}"]`).text() : undefined;
}

describe("SearchBar", () => {
  it("D4: the search box has a visible label", () => {
    expect(labelOf(bar(), "input")).toBe("Title");
  });

  it("D4: the genre list has a visible label", () => {
    expect(labelOf(bar(), "select")).toBe("Genre");
  });

  it("sends the search when the form is submitted", async () => {
    const w = bar();
    await w.find("form").trigger("submit");
    expect(w.emitted("search")).toHaveLength(1);
  });
});
