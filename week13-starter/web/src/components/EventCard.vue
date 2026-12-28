<script setup lang="ts">
import { computed } from "vue";
import type { CampusEvent } from "../types";
import { formatDate, seatsLeft } from "../format";
import { apiUrl } from "../api/http";

const props = defineProps<{ event: CampusEvent }>();

const left = computed(() => seatsLeft(props.event));
const isFull = computed(() => left.value === 0);
const almostFull = computed(() => left.value > 0 && left.value <= 5);
</script>

<template>
  <article class="card" :class="{ full: isFull }">
    <img
      v-if="event.imageUrl"
      :src="apiUrl(event.imageUrl)"
      alt=""
      width="400"
      height="200"
      loading="lazy"
      class="picture"
    />
    <p class="category">{{ event.category }}</p>
    <h2> 
      <RouterLink :to="{ name: 'event-detail', params: { id: event.id } }">{{ event.title }}</RouterLink>
    </h2>
    <p class="meta">{{ formatDate(event.startsAt) }} · {{ event.location }}</p>

    <p v-if="isFull" class="badge">Full</p>
    <p v-else class="seats" :class="{ warn: almostFull }">
      {{ left }} seat{{ left === 1 ? "" : "s" }} left
    </p>
  </article>
</template>

<style scoped>
.card { background: white; border-radius: 10px; padding: 16px; display: flex; flex-direction: column; gap: 6px; }
.card.full { background: #f9fafb; border: 1px solid #d1d5db; }
.picture { width: 100%; height: auto; aspect-ratio: 2 / 1; object-fit: cover; border-radius: 6px; }
h2 { font-size: 1.1rem; margin: 0; }
h2 a { color: inherit; text-decoration: none; }
h2 a:hover { text-decoration: underline; }
.category { text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.05em; color: #1d5fa7; margin: 0; }
.meta { color: #4b5563; margin: 0; }
.seats, .badge { margin: 0; font-weight: 600; }
.warn { color: #b91c1c; }
.badge { color: white; background: #b91c1c; align-self: flex-start; padding: 2px 10px; border-radius: 999px; }
</style>
