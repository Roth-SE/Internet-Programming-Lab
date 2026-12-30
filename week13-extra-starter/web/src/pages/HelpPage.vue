<script setup lang="ts">
import { computed, ref } from "vue";
import { ARTICLES } from "../help/articles";

const topic = ref("");
const topics = [...new Set(ARTICLES.map((a) => a.topic))].sort();
const shown = computed(() =>
  ARTICLES.filter((a) => !topic.value || a.topic === topic.value).slice(0, 30),
);
</script>

<template>
  <h1>Help</h1>
  <div class="field">
    <label for="help-topic">Topic</label>
    <select id="help-topic" v-model="topic">
      <option value="">All topics</option>
      <option v-for="t in topics" :key="t" :value="t">{{ t }}</option>
    </select>
  </div>
  <section v-for="a in shown" :key="a.id" class="article">
    <h2>{{ a.question }}</h2>
    <p>{{ a.answer }}</p>
  </section>
</template>
