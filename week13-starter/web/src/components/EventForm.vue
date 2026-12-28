<script setup lang="ts">
import { computed, nextTick, reactive, ref } from "vue";
import type { EventInput } from "../types";
import { hasErrors, validateEvent } from "../validation";

defineProps<{ pending?: boolean }>();
const emit = defineEmits<{ submit: [input: EventInput] }>();

// <input type="datetime-local"> gives "2026-11-02T09:00" (local time, no zone)
const form = reactive({ title: "", category: "talk" as EventInput["category"], startsAt: "", location: "", capacity: 30, description: "" });
const formEl = ref<HTMLFormElement | null>(null);
const submitted = ref(false);

const input = computed<EventInput>(() => ({
  ...form,
  title: form.title.trim(),
  location: form.location.trim(),
  startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : "",
}));
const errors = computed(() => validateEvent(input.value));

async function onSubmit() {
  submitted.value = true;
  if (hasErrors(errors.value)) {
    await nextTick();
    formEl.value?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
    return;
  }
  emit("submit", input.value);
}
</script>

<template>
  <form ref="formEl" novalidate @submit.prevent="onSubmit">
    <label>
      Title
      <input
        v-model="form.title"
        name="title"
        :aria-invalid="submitted && errors.title ? 'true' : undefined"
        :aria-describedby="submitted && errors.title ? 'event-title-error' : undefined"
      />
    </label>
    <p v-if="submitted && errors.title" id="event-title-error" class="error">{{ errors.title }}</p>

    <label>
      Category
      <select v-model="form.category" name="category">
        <option value="talk">Talk</option>
        <option value="workshop">Workshop</option>
        <option value="social">Social</option>
        <option value="sport">Sport</option>
      </select>
    </label>

    <label>
      Starts at
      <input
        v-model="form.startsAt"
        name="startsAt"
        type="datetime-local"
        :aria-invalid="submitted && errors.startsAt ? 'true' : undefined"
        :aria-describedby="submitted && errors.startsAt ? 'event-startsAt-error' : undefined"
      />
    </label>
    <p v-if="submitted && errors.startsAt" id="event-startsAt-error" class="error">{{ errors.startsAt }}</p>

    <label>
      Location
      <input
        v-model="form.location"
        name="location"
        :aria-invalid="submitted && errors.location ? 'true' : undefined"
        :aria-describedby="submitted && errors.location ? 'event-location-error' : undefined"
      />
    </label>
    <p v-if="submitted && errors.location" id="event-location-error" class="error">{{ errors.location }}</p>

    <label>
      Capacity
      <input
        v-model.number="form.capacity"
        name="capacity"
        type="number"
        min="1"
        :aria-invalid="submitted && errors.capacity ? 'true' : undefined"
        :aria-describedby="submitted && errors.capacity ? 'event-capacity-error' : undefined"
      />
    </label>
    <p v-if="submitted && errors.capacity" id="event-capacity-error" class="error">{{ errors.capacity }}</p>

    <label>
      Description
      <textarea
        v-model="form.description"
        name="description"
        rows="4"
        :aria-invalid="submitted && errors.description ? 'true' : undefined"
        :aria-describedby="submitted && errors.description ? 'event-description-error' : undefined"
      />
    </label>
    <p v-if="submitted && errors.description" id="event-description-error" class="error">{{ errors.description }}</p>

    <button type="submit" :disabled="pending">{{ pending ? "Saving..." : "Create event" }}</button>
  </form>
</template>

<style scoped>
form { display: flex; flex-direction: column; gap: 8px; max-width: 480px; }
label { display: flex; flex-direction: column; gap: 4px; font-weight: 600; }
.error { color: #b91c1c; margin: 0; font-size: 0.9rem; }
button { align-self: flex-start; margin-top: 8px; }
</style>
