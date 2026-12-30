<script setup lang="ts">
import { ref } from "vue";
import { ApiError, reserve, STUDENT_ID, STUDENT_ID_MESSAGE } from "../api";
import type { Reservation } from "../types";

const props = defineProps<{ bookId: number; disabled?: boolean }>();
const emit = defineEmits<{ reserved: [reservation: Reservation] }>();

const studentId = ref("");
const error = ref("");
const sending = ref(false);

async function submit() {
  error.value = "";
  const id = studentId.value.trim();
  if (!STUDENT_ID.test(id)) {
    error.value = STUDENT_ID_MESSAGE;
    return;
  }
  sending.value = true;
  try {
    const reservation = await reserve(props.bookId, id);
    studentId.value = "";
    emit("reserved", reservation);
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Could not reach the library. Try again.";
  } finally {
    sending.value = false;
  }
}
</script>

<template>
  <form class="reserve" novalidate @submit.prevent="submit">
    <div class="field">
      <label for="student-id">Student ID</label>
      <!-- TODO D8: a sighted user sees the red error. Make a screen reader user hear it too:
           1. on the <input>: :aria-invalid="error ? 'true' : 'false'"
           2. on the <input>: when there is an error, aria-describedby must also name the error:
              :aria-describedby="error ? 'student-id-hint student-id-error' : 'student-id-hint'"
              (this replaces aria-describedby="student-id-hint")
           3. on the error <p>: id="student-id-error" and role="alert" -->
      <input
        id="student-id"
        v-model="studentId"
        autocomplete="off"
        :aria-invalid="error ? 'true' : 'false'"
        :aria-describedby="error ? 'student-id-hint student-id-error' : 'student-id-hint'"
      />
      <p id="student-id-hint" class="hint">For example e20230001</p>
      <p v-if="error" id="student-id-error" class="error" role="alert">{{ error }}</p>
    </div>
    <button type="submit" :disabled="disabled || sending">Reserve this book</button>
  </form>
</template>
