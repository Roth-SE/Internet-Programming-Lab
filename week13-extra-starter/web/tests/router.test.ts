import { afterEach, describe, expect, it } from "vitest";
import { flushPromises } from "@vue/test-utils";
import { createMemoryHistory } from "vue-router";
import { makeRouter } from "../src/router";
import { mountApp } from "./helpers";
import routerSource from "../src/router.ts?raw";

afterEach(() => {
  document.body.innerHTML = "";
  document.title = "";
});

describe("router", () => {
  it("C1: the help page is loaded lazily (not in the first download)", () => {
    const help = makeRouter(createMemoryHistory())
      .getRoutes()
      .find((r) => r.name === "help")!;
    // A lazy route's component is a function that calls import(); an eager one is a component object
    expect(typeof help.components?.default).toBe("function");
    // A static import of the same file would put it back in the first download
    expect(routerSource).not.toMatch(/^import .*HelpPage/m);
  });

  it("D10: the browser tab says which page this is", async () => {
    const { router } = await mountApp("/");
    expect(document.title).toBe("Find a book · Campus Library");
    await router.push("/reservations");
    await flushPromises();
    expect(document.title).toBe("My reservations · Campus Library");
  });

  it("D10: after a click on a link, the focus moves to the new page's h1", async () => {
    const { w } = await mountApp("/");
    await w.find('a[href="/reservations"]').trigger("click");
    await flushPromises();
    expect(document.activeElement?.tagName).toBe("H1");
    expect(document.activeElement?.textContent).toBe("My reservations");
  });

  it("on the first load, the focus is left where the browser puts it", async () => {
    await mountApp("/");
    expect(document.activeElement).toBe(document.body);
  });
});
