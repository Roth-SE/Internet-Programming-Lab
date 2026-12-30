<script setup lang="ts">
import { ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { getBook } from "../api";
import { SITE } from "../router";
import type { BookDetail, Reservation } from "../types";
import ReserveForm from "../components/ReserveForm.vue";
import Notice from "../components/Notice.vue";

const route = useRoute();
const book = ref<BookDetail | null>(null);
const error = ref("");
const notice = ref("");

async function load(id: number) {
  book.value = null;
  error.value = "";
  try {
    book.value = await getBook(id);
    document.title = `${book.value.title} · ${SITE}`;
  } catch {
    error.value = "This book does not exist.";
  }
}

function reserved(r: Reservation) {
  notice.value = `Reserved "${r.title}". Pick it up at the front desk within 3 days.`;
  if (book.value) book.value.available--;
}

watch(() => Number(route.params.id), load, { immediate: true });
</script>

<template>
  <p><RouterLink to="/">← All books</RouterLink></p>
  <p v-if="error" class="error">{{ error }}</p>
  <h1 v-else>{{ book?.title ?? "Loading…" }}</h1>
  <div v-if="book" class="detail">
    <!-- Not lazy: this is the biggest thing on the page, often the LCP -->
    <img :src="book.coverUrl" alt="" class="cover-large" width="240" height="360" />
    <div>
      <p>By {{ book.author.name }}, {{ book.year }} · {{ book.genre }}</p>
      <p>{{ book.summary }}</p>
      <p>
        <strong>{{ book.available }} of {{ book.copies }}</strong>
        {{ book.copies === 1 ? "copy" : "copies" }} free
      </p>
      <h2>Reserve it</h2>
      <Notice v-if="notice" :message="notice" @close="notice = ''" />
      <ReserveForm :book-id="book.id" :disabled="book.available < 1" @reserved="reserved" />
    </div>
  </div>
</template>
