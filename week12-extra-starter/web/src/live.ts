import { ref } from "vue";
import { API_URL } from "./api";
import { useJobsStore } from "./stores/jobs";
import type { PrintJob } from "./types";

export type LiveStatus = "connecting" | "live" | "reconnecting";

// Only what we use of the browser's EventSource, so the tests can pass a fake one
export type LiveSource = Pick<EventSource, "addEventListener" | "close">;
export type SourceFactory = (url: string) => LiveSource;

const defaultFactory: SourceFactory = url => new EventSource(url);

// Opens the Server-Sent Events stream and keeps the jobs store up to date.
// Returns the connection status (for the badge) and a function that closes it.
export function startLive(createSource: SourceFactory = defaultFactory) {
  const jobs = useJobsStore();
  const status = ref<LiveStatus>("connecting");
  const source = createSource(`${API_URL}/jobs/stream`);

  // TODO D1: "event: job" carries a whole job as JSON in e.data.
  //   source.addEventListener("job", e => { ... });
  //   Parse it: JSON.parse((e as MessageEvent<string>).data) as PrintJob
  //   and give it to jobs.upsert(...)
  source.addEventListener("job", e => {
    const job = JSON.parse((e as MessageEvent<string>).data) as PrintJob;
    jobs.upsert(job);
  });

  // TODO D2: "event: removed" carries { id }. Call jobs.remove(id).
  source.addEventListener("removed", e => {
    const { id } = JSON.parse((e as MessageEvent<string>).data) as { id: number };
    jobs.remove(id);
  });

  // TODO D3: "open": the stream is connected (at first, or again after the API restarted).
  //   Set status.value = "live", and load the list now: void jobs.load()
  //   Why now, and not before opening the stream? (Explain-it question 2)
  source.addEventListener("open", () => {
    status.value = "live";
    void jobs.load();
  });

  // TODO D4: "error": the connection broke. Set status.value = "reconnecting".
  //   EventSource tries again by itself, so there is nothing else to do.
  source.addEventListener("error", () => {
    status.value = "reconnecting";
  });
  return { status, stop: () => source.close() };
}
