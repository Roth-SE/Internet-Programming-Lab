import { describe, expect, it } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import ReserveForm from "../src/components/ReserveForm.vue";
import { apiError, mockFetch } from "./helpers";

async function submitWith(studentId: string) {
  const w = mount(ReserveForm, { props: { bookId: 2 }, attachTo: document.body });
  await w.find("input").setValue(studentId);
  await w.find("form").trigger("submit");
  await flushPromises();
  return w;
}

describe("ReserveForm", () => {
  it("before any error, the field is valid and described by its hint", () => {
    const input = mount(ReserveForm, { props: { bookId: 2 } }).find("input");
    expect(input.attributes("aria-invalid")).not.toBe("true");
    expect(input.attributes("aria-describedby")).toBe("student-id-hint");
  });

  it("shows an error for a wrong student ID, without calling the API", async () => {
    const calls = mockFetch({});
    const w = await submitWith("1234");
    expect(w.find(".error").text()).toContain("the letter e and 8 digits");
    expect(calls).toHaveLength(0);
  });

  it("D8: the field says it is invalid (aria-invalid)", async () => {
    const w = await submitWith("1234");
    expect(w.find("input").attributes("aria-invalid")).toBe("true");
  });

  it("D8: the error has an id, and the field points to it (aria-describedby)", async () => {
    const w = await submitWith("1234");
    const errorId = w.find(".error").attributes("id");
    expect(errorId).toBeTruthy();
    const describedBy = w.find("input").attributes("aria-describedby")?.split(" ") ?? [];
    expect(describedBy).toContain(errorId);
    expect(describedBy).toContain("student-id-hint");
  });

  it("D8: the error is read out as soon as it appears (role=alert)", async () => {
    const w = await submitWith("1234");
    expect(w.find(".error").attributes("role")).toBe("alert");
  });

  it("sends a good student ID to the API and tells the page", async () => {
    const calls = mockFetch({
      "POST /reservations": { id: 1, bookId: 2, title: "Moonlight", studentId: "e20230001", createdAt: "" },
    });
    const w = await submitWith("e20230001");
    expect(calls[0]).toMatchObject({ method: "POST", body: { bookId: 2, studentId: "e20230001" } });
    expect(w.emitted("reserved")).toHaveLength(1);
  });

  it("shows the API's message when the API says no", async () => {
    mockFetch({ "POST /reservations": apiError(409, "All copies of this book are reserved") });
    const w = await submitWith("e20230001");
    expect(w.find(".error").text()).toBe("All copies of this book are reserved");
  });
});
