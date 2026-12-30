<script setup lang="ts">
import { ref } from "vue";
import { RouterLink } from "vue-router";
import { myReservations, STUDENT_ID, STUDENT_ID_MESSAGE } from "../api";
import type { Reservation } from "../types";

const studentId = ref("");
const list = ref<Reservation[] | null>(null);
const error = ref("");

async function show() {
  error.value = "";
  if (!STUDENT_ID.test(studentId.value.trim())) {
    error.value = STUDENT_ID_MESSAGE;
    return;
  }
  try {
    list.value = await myReservations(studentId.value.trim());
  } catch {
    error.value = "Could not load your reservations.";
  }
}
</script>

<template>
  <h1>My reservations</h1>
  <form class="search" novalidate @submit.prevent="show">
    <div class="field">
      <label for="my-id">Student ID</label>
      <input
        id="my-id"
        v-model="studentId"
        :aria-invalid="error ? 'true' : 'false'"
        :aria-describedby="error ? 'my-id-error' : undefined"
      />
    </div>
    <button type="submit">Show</button>
  </form>
  <p v-if="error" id="my-id-error" class="error" role="alert">{{ error }}</p>
  <template v-if="list">
    <p v-if="list.length === 0">You have no reservations.</p>
    <ul v-else class="list">
      <li v-for="r in list" :key="r.id">
        <RouterLink :to="`/books/${r.bookId}`">{{ r.title }}</RouterLink>
        <span class="muted"> · reserved {{ new Date(r.createdAt).toLocaleString("en-GB") }}</span>
      </li>
    </ul>
  </template>
</template>
