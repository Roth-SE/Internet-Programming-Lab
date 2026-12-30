<script setup lang="ts">
defineProps<{ message: string }>();
const emit = defineEmits<{ close: [] }>();
</script>

<template>
  <div class="notice" role="status">
    <p>{{ message }}</p>
    <!-- TODO D3: this button shows only an icon. What does a screen reader call it?
         Give the button a name with aria-label="Close", and hide the icon with aria-hidden="true". -->
    <button type="button" class="icon-button" aria-label="Close" @click="emit('close')">
      <svg  viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.5" />
      </svg>
    </button>
  </div>
</template>
