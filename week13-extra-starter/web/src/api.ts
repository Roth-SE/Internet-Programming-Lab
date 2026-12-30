import type { BookDetail, BookSummary, Genre, Page, Reservation } from "./types";

export const API_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(API_URL + path, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message = Array.isArray(body.message) ? body.message.join(" ") : body.message;
    throw new ApiError(res.status, message ?? `Request failed: ${res.status}`);
  }
  return (await res.json()) as T;
}

export interface BookFilters {
  q?: string;
  genre?: string;
  page?: number;
}

export function listBooks(filters: BookFilters = {}): Promise<Page<BookSummary>> {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.genre) params.set("genre", filters.genre);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  const search = params.toString();
  return request(`/books${search ? `?${search}` : ""}`);
}

export const getBook = (id: number) => request<BookDetail>(`/books/${id}`);
export const listGenres = () => request<Genre[]>("/genres");

export const reserve = (bookId: number, studentId: string) =>
  request<Reservation>("/reservations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bookId, studentId }),
  });

export const myReservations = (studentId: string) =>
  request<Reservation[]>(`/reservations?studentId=${encodeURIComponent(studentId)}`);

// The same rule as the API: the letter e and 8 digits
export const STUDENT_ID = /^e\d{8}$/;
export const STUDENT_ID_MESSAGE =
  "Student ID must be the letter e and 8 digits, for example e20230001";
