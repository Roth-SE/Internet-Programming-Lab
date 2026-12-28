import { nextTick } from "vue";
import { createRouter, createWebHistory, type RouterHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";
import EventsPage from "../pages/EventsPage.vue";

declare module "vue-router" {
  interface RouteMeta {
    requiresAuth?: boolean;
    organiserOnly?: boolean;
    title?: string;
  }
}

export const routes = [
  { path: "/", name: "events", component: EventsPage, meta: { title: "Upcoming events" } },
  { path: "/login", name: "login", component: () => import("../pages/LoginPage.vue"), meta: { title: "Log in" } },
  { path: "/events/new", name: "event-new", component: () => import("../pages/NewEventPage.vue"), meta: { requiresAuth: true, organiserOnly: true, title: "New event" } },
  { path: "/events/:id(\\d+)", name: "event-detail", component: () => import("../pages/EventDetailPage.vue"), props: true, meta: { title: "Event" } },
  { path: "/my-bookings", name: "my-bookings", component: () => import("../pages/MyBookingsPage.vue"), meta: { requiresAuth: true, title: "My bookings" } },
  { path: "/:pathMatch(.*)*", name: "not-found", component: () => import("../pages/NotFoundPage.vue"), meta: { title: "Not found" } },
];

export function makeRouter(history: RouterHistory = createWebHistory()) {
  const router = createRouter({ history, routes });

  // This only decides what the browser shows. The API checks the token and the
  // role again on every request: a guard in the browser is not security.
  router.beforeEach(to => {
    const auth = useAuthStore();
    if (to.meta.requiresAuth && !auth.isLoggedIn) {
      return { name: "login", query: { redirect: to.fullPath } };
    }
    if (to.meta.organiserOnly && !auth.isOrganiser) {
      return { name: "events", query: { denied: "1" } };
    }
  });

  router.afterEach(async (to, from) => {
    document.title = to.meta.title ? `${to.meta.title} · Campus Events` : "Campus Events";
    if (from.matched.length > 0) {
      await nextTick();
      const h1 = document.querySelector<HTMLElement>("main h1");
      if (h1) {
        h1.tabIndex = -1;
        h1.focus();
      }
    }
  });

  return router;
}
