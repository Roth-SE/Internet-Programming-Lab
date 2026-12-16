import { test, expect } from '../fixtures';
import { STATE } from '../test-env';

test('D5: an organiser creates an event and a student books it', async ({ browser, organiserApi }) => {
  const organiserContext = await browser.newContext({ storageState: STATE.organiser });
  const studentContext = await browser.newContext({ storageState: STATE.student });
  let createdEventId: string | undefined;

  try {
    const organiser = await organiserContext.newPage();
    const student = await studentContext.newPage();

    // 1. The organiser creates an event with 2 seats using the form (a date in the future)
    const title = `Two-User Event ${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const futureDate = `${new Date().getFullYear() + 1}-03-15T18:00`;

    await organiser.goto('/events/new');
    await organiser.getByLabel('Title').fill(title);
    await organiser.getByLabel('Starts at').fill(futureDate);
    await organiser.getByLabel('Location').fill('Room 101');
    await organiser.getByLabel('Capacity').fill('2');
    await organiser.getByRole('button', { name: 'Create event' }).click();

    await expect(organiser).toHaveURL(/\/events\/\d+$/);
    createdEventId = organiser.url().split('/').pop();
    await expect(organiser.getByRole('heading', { name: title })).toBeVisible();

    // 2. The student finds it on the home page and books both seats
    await student.goto('/');
    await student.getByRole('link', { name: title }).click();
    await student.getByLabel('Seats').fill('2');
    await student.getByRole('button', { name: 'Book' }).click();
    await expect(student).toHaveURL('/my-bookings');

    // 3. The organiser reloads the event page: "This event is full."
    await organiser.reload();
    await expect(organiser.getByText('This event is full.')).toBeVisible();
  } finally {
    await organiserContext.close();
    await studentContext.close();
    if (createdEventId) await organiserApi.delete(`/events/${createdEventId}`);
  }
});
