<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ page: number; total: number; pageSize: number }>();
const emit = defineEmits<{ go: [page: number] }>();
const pages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)));
</script>

<template>
  <nav class="pager" aria-label="Pages">
    <button type="button" class="secondary" :disabled="page <= 1" @click="emit('go', page - 1)">
      Previous
    </button>
    <span>Page {{ page }} of {{ pages }}</span>
    <button type="button" class="secondary" :disabled="page >= pages" @click="emit('go', page + 1)">
      Next
    </button>
  </nav>
</template>
