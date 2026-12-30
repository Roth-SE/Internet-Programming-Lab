import { vi } from "vitest";
import { createMemoryHistory } from "vue-router";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import App from "../src/App.vue";
import { makeRouter } from "../src/router";
import type { BookDetail, BookSummary, Genre, Page } from "../src/types";

export const sampleBooks: BookSummary[] = [
  { id: 1, title: "A Gentle Guide to Web Accessibility", genre: "Computer Science", year: 2019, author: { id: 7, name: "Sokha Chan" }, coverUrl: "/covers/1.svg" },
  { id: 2, title: "Moonlight over the Mekong", genre: "Fiction", year: 2004, author: { id: 3, name: "Dara Keo" }, coverUrl: "/covers/2.svg" },
  { id: 3, title: "Databases in Plain Words", genre: "Computer Science", year: 2021, author: { id: 9, name: "Mei Sato" }, coverUrl: "/covers/3.svg" },
];

export const bookDetail: BookDetail = {
  ...sampleBooks[0]!,
  summary: "A clear and friendly introduction, with many small examples.",
  copies: 2,
  available: 2,
};

export const genres: Genre[] = [
  { name: "Computer Science", count: 6200 },
  { name: "Fiction", count: 6300 },
];

export function pageOf(items: BookSummary[], total = items.length): Page<BookSummary> {
  return { items, total, page: 1, pageSize: 12 };
}

// A fake fetch: `routes` maps "METHOD /path" to a response body, or to a whole Response
// (for errors). The path may include the query (?q=...), or not.
// Every call is recorded so tests can check what the app sent.
export function mockFetch(routes: Record<string, unknown>) {
  const calls: { method: string; path: string; body?: unknown }[] = [];
  const fn = vi.fn(async (url: string, init: RequestInit = {}) => {
    const method = init.method ?? "GET";
    const u = new URL(url);
    const path = u.pathname + u.search;
    const body = typeof init.body === "string" ? JSON.parse(init.body) : undefined;
    calls.push({ method, path, body });
    // The exact path with its query first, then the path without the query
    const keys = Object.keys(routes);
    const key = keys.find((k) => k === `${method} ${path}`) ?? keys.find((k) => k === `${method} ${u.pathname}`);
    if (!key) return new Response("not found", { status: 404 });
    const value = routes[key];
    if (value instanceof Response) return value.clone();
    return Response.json(value);
  });
  vi.stubGlobal("fetch", fn);
  return calls;
}

// The same JSON error as NestJS
export function apiError(statusCode: number, message: string | string[]): Response {
  return Response.json({ statusCode, message }, { status: statusCode });
}

export const defaultRoutes = {
  "GET /books": pageOf(sampleBooks, 50000),
  "GET /genres": genres,
  "GET /books/1": bookDetail,
  "GET /reservations": [],
};

// Mounts the whole app at `path`, attached to the document so focus works as in a browser
export async function mountApp(path: string, routes: Record<string, unknown> = defaultRoutes) {
  const calls = mockFetch(routes);
  const router = makeRouter(createMemoryHistory());
  await router.push(path);
  await router.isReady();
  const w: VueWrapper = mount(App, {
    global: { plugins: [router] },
    attachTo: document.body.appendChild(document.createElement("div")),
  });
  await flushPromises();
  return { w, router, calls };
}
