import { test, expect } from '../fixtures';
import { STATE } from '../test-env';

// Part F: these 4 tests fail. The app is fine: each test is wrong.
// Find why (read the error, open the trace), fix the TEST, and write one line
// above it saying what was wrong. Do not change the app.

test.describe('as organiser', () => {
  test.use({ storageState: STATE.organiser });

  test('F1: booking opens My bookings', async ({ page, createEvent }) => {
    const event = await createEvent({ capacity: 5 });
    await page.goto(`/events/${event.id}`);
    await page.getByLabel('Seats').fill('1');
    await page.getByRole('button', { name: 'Book' }).click();
    // Was wrong: page.url() checked the URL immediately without waiting for the async booking and navigation.
    await expect(page).toHaveURL('/my-bookings');
  });

  test('F3: cancelling a booking', async ({ page, createEvent, organiserApi }) => {
    const event = await createEvent({ capacity: 5 });
    await organiserApi.post(`/events/${event.id}/bookings`, { data: { seats: 1 } });

    await page.goto('/my-bookings');
    const row = page.getByRole('listitem').filter({ hasText: event.title });
    // Was wrong: Playwright automatically dismisses unhandled confirm() dialogs, so the cancel never ran.
    page.once('dialog', (dialog) => dialog.accept());
    await row.getByRole('button', { name: 'Cancel' }).click();
    await expect(row).toBeHidden();
  });

  test('F4: creating an event', async ({ page, organiserApi }) => {
    await page.goto('/events/new');
    await page.getByLabel('Title').fill(`Hack Day ${Date.now()}`);
    // Was wrong: the hardcoded date 2026-11-20T10:00 is in the past, so form validation rejected it.
    await page.getByLabel('Starts at').fill(`${new Date().getFullYear() + 1}-03-15T10:00`);
    await page.getByLabel('Location').fill('Lab 3');
    await page.getByRole('button', { name: 'Create event' }).click();
    await expect(page).toHaveURL(/\/events\/\d+$/);
    const id = page.url().split('/').pop();
    if (id) await organiserApi.delete(`/events/${id}`);
  });
});

test('F2: opening the Git Workshop', async ({ page }) => {
  await page.goto('/');
  // Was wrong: getByText('Workshop') matched multiple elements on the page (strict mode violation).
  await page.getByRole('link', { name: 'Git Workshop' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Git Workshop');
});
