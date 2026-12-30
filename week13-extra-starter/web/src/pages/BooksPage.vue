<script setup lang="ts">
import { onMounted, ref } from "vue";
import { listBooks, listGenres } from "../api";
import type { BookSummary, Genre } from "../types";
import BookCard from "../components/BookCard.vue";
import SearchBar from "../components/SearchBar.vue";
import Pager from "../components/Pager.vue";

const books = ref<BookSummary[]>([]);
const genres = ref<Genre[]>([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(12);
const q = ref("");
const genre = ref("");
const loading = ref(true);
const error = ref("");

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const result = await listBooks({ q: q.value, genre: genre.value, page: page.value });
    books.value = result.items;
    total.value = result.total;
    pageSize.value = result.pageSize;
  } catch {
    error.value = "Could not load the books. Is the API running?";
  } finally {
    loading.value = false;
  }
}

function search() {
  page.value = 1;
  void load();
}

function go(to: number) {
  page.value = to;
  void load();
}

onMounted(() => {
  void load();
  listGenres()
    .then((g) => (genres.value = g))
    .catch(() => {});
});
</script>

<template>
  <h1>Find a book</h1>
  <SearchBar v-model:q="q" v-model:genre="genre" :genres="genres" @search="search" />
  <!-- TODO D9: after a search, a screen reader user does not know that the list changed.
       Add role="status" to this <p>: the new count is then read out, without moving the focus. -->
  <p class="count" role="status">
    {{ loading ? "Loading…" : `${total.toLocaleString("en")} ${total === 1 ? "book" : "books"} found` }}
  </p>
  <p v-if="error" class="error">{{ error }}</p>
  <ul class="grid">
    <li v-for="book in books" :key="book.id"><BookCard :book="book" /></li>
  </ul>
  <Pager v-if="total > 0" :page="page" :total="total" :page-size="pageSize" @go="go" />
</template>
