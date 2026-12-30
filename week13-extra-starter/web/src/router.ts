import { nextTick } from "vue";
import { createRouter, createWebHistory, type RouterHistory } from "vue-router";
import BooksPage from "./pages/BooksPage.vue";
import BookPage from "./pages/BookPage.vue";
import ReservationsPage from "./pages/ReservationsPage.vue";
import { focusMainHeading } from "./focus";

export const SITE = "Campus Library";

export function makeRouter(history: RouterHistory = createWebHistory()) {
  const router = createRouter({
    history,
    routes: [
      { path: "/", name: "books", component: BooksPage, meta: { title: "Find a book" } },
      { path: "/books/:id", name: "book", component: BookPage, meta: { title: "Book" } },
      {
        path: "/reservations",
        name: "reservations",
        component: ReservationsPage,
        meta: { title: "My reservations" },
      },
      {
        path: "/help",
        name: "help",
        // TODO C1: the help pages are 250 kB, and every visitor downloads them on the first page.
        // Make this route lazy: replace HelpPage with () => import("./pages/HelpPage.vue")
        // and delete the `import HelpPage` line at the top of this file.
        component: () => import("./pages/HelpPage.vue"),
        meta: { title: "Help" },
      },
    ],
  });

  router.afterEach((to, from) => {
    // TODO D10a: set the browser tab's title, for example "Find a book · Campus Library":
    document.title = `${to.meta.title} · ${SITE}`;

    // First load: leave the focus where the browser puts it
    if (!from.matched.length || to.fullPath === from.fullPath) return;

    // TODO D10b: after a click on a link, move the focus to the new page's h1.
    // Wait until Vue has shown the new page, then call the helper in focus.ts:
    document.title = `${to.meta.title} · ${SITE}`;
    void nextTick(focusMainHeading);
    void nextTick(focusMainHeading);
  });

  return router;
}

declare module "vue-router" {
  interface RouteMeta {
    title: string;
  }
}
