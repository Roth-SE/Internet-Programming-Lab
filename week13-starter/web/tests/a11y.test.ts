import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { createMemoryHistory } from "vue-router";
import axe from "axe-core";
// ?raw: Vite gives the file's text instead of running it
import indexHtml from "../index.html?raw";
import { makeRouter } from "../src/router";
import App from "../src/App.vue";
import { setAuthToken } from "../src/api/http";
import { useAuthStore } from "../src/stores/auth";
import { useNotificationsStore } from "../src/stores/notifications";
import { mockFetch, organiser, pageOf, sampleEvents } from "./helpers";

// Week 13: accessibility checks.
// axe-core is the engine behind Lighthouse's accessibility score and the axe
// browser extension. Here it checks the HTML our components render.
// jsdom does not draw anything, so colour contrast cannot be checked here:
// use Lighthouse or the axe extension in a real browser for that.

const withPicture = { ...sampleEvents[1]!, imageUrl: "/uploads/3f9c.png" };

let w: VueWrapper | undefined;
beforeEach(() => {
  localStorage.clear();
  setAuthToken(null);
});
afterEach(() => {
  w?.unmount();
  w = undefined;
  document.body.innerHTML = "";
});

async function mountApp(path: string, { asOrganiser = false } = {}) {
  mockFetch({
    "POST /auth/login": { accessToken: "t", user: organiser },
    "GET /events": pageOf([sampleEvents[0]!, withPicture, ...sampleEvents.slice(2)], { total: 12 }),
    "GET /events/2": withPicture,
    "GET /bookings": [],
  });
  const pinia = createPinia();
  setActivePinia(pinia);
  if (asOrganiser) await useAuthStore().login({ email: organiser.email, password: "x" });
  const router = makeRouter(createMemoryHistory());
  router.push(path);
  await router.isReady();
  // Attached to the document, so focus and axe work as in a browser
  w = mount(App, { global: { plugins: [pinia, router] }, attachTo: document.body.appendChild(document.createElement("div")) });
  await flushPromises();
  return { w, router };
}

// Runs axe on the whole page and returns a readable list of problems
async function violations() {
  const results = await axe.run(document.body, { rules: { "color-contrast": { enabled: false } } });
  return results.violations.map(v => `${v.id}: ${v.help} (${v.nodes.map(n => n.target.join(" ")).join(", ")})`);
}

describe("axe finds no problems", () => {
  it("on the event list (cards, pictures, filters, pager)", async () => {
    await mountApp("/");
    expect(document.querySelectorAll("article")).toHaveLength(6);
    expect(await violations()).toEqual([]);
  });

  it("on an event page, logged in as its organiser (booking form and upload)", async () => {
    await mountApp("/events/2", { asOrganiser: true });
    expect(document.querySelector("h1")?.textContent).toBe("Git Workshop");
    expect(await violations()).toEqual([]);
  });

  it("on the new event form, showing its errors", async () => {
    const { w } = await mountApp("/events/new", { asOrganiser: true });
    await w.find("form").trigger("submit");
    expect(document.querySelectorAll(".error").length).toBeGreaterThan(0);
    expect(await violations()).toEqual([]);
  });

  it("on the login page and with a notification on screen", async () => {
    await mountApp("/login");
    useNotificationsStore().push({ text: "Reminder: Git Workshop is tomorrow", eventId: 2 });
    await flushPromises();
    expect(await violations()).toEqual([]);
  });
});

describe("keyboard and screen reader details", () => {
  it("the first thing Tab reaches is a skip link to the main content", async () => {
    await mountApp("/");
    const first = document.querySelector<HTMLAnchorElement>("a[href], button, input, select");
    expect(first?.textContent).toBe("Skip to main content");
    expect(first?.getAttribute("href")).toBe("#main");
    expect(document.getElementById("main")?.tagName).toBe("MAIN");
  });

  it("after moving to another page, the focus is on its heading and the tab title changes", async () => {
    const { router } = await mountApp("/");
    expect(document.title).toBe("Upcoming events · Campus Events");
    await router.push("/login");
    await flushPromises();
    expect(document.activeElement?.tagName).toBe("H1");
    expect(document.activeElement?.textContent).toBe("Log in");
    expect(document.title).toBe("Log in · Campus Events");
  });

  it("an event page's tab shows the event's title", async () => {
    await mountApp("/events/2");
    expect(document.title).toBe("Git Workshop · Campus Events");
  });

  it("a wrong field is marked invalid, linked to its message, and gets the focus", async () => {
    const { w } = await mountApp("/login");
    await w.find("form").trigger("submit");
    await flushPromises();
    const email = w.find("input[name=email]");
    expect(email.attributes("aria-invalid")).toBe("true");
    const message = document.getElementById(email.attributes("aria-describedby")!);
    expect(message?.textContent).toMatch(/email/i);
    expect(document.activeElement).toBe(email.element); // the first wrong field
    // Fixed fields lose the marks
    await email.setValue("dara@example.edu");
    expect(email.attributes("aria-invalid")).toBeUndefined();
  });

  it("index.html names the language and describes the page", () => {
    const html = indexHtml;
    expect(html).toMatch(/<html lang="en">/);
    expect(html).toMatch(/<meta name="description" content=".+"/);
    expect(html).toMatch(/<meta name="viewport"/);
  });
});

describe("performance details", () => {
  it("only the first page is in the main bundle: the others are loaded when visited", () => {
    const router = makeRouter(createMemoryHistory());
    const lazy = router.getRoutes().filter(r => r.name !== "events").map(r => typeof r.components?.default);
    expect(lazy.every(t => t === "function")).toBe(true);
  });

  it("pictures in the list load lazily and keep their space (no layout shift)", async () => {
    await mountApp("/");
    const img = document.querySelector("article img")!;
    expect(img.getAttribute("loading")).toBe("lazy");
    expect(img.getAttribute("width")).toBeTruthy();
    expect(img.getAttribute("height")).toBeTruthy();
    expect(img.hasAttribute("alt")).toBe(true);
  });
});
