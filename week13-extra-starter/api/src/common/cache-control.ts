import { Header } from '@nestjs/common';

// Three ways to answer "may the browser keep this answer?"

// Public data that almost never changes: keep it for `seconds`, without asking again
export const CacheFor = (seconds: number) =>
  Header('Cache-Control', `public, max-age=${seconds}`);

// Public data that can change at any time: you may keep it, but ask the API
// first each time (with the ETag). The API answers 304 Not Modified if it did not change.
export const Revalidate = () => Header('Cache-Control', 'no-cache');

// Personal data: never store it, not in the browser, not in a proxy
export const NoStore = () => Header('Cache-Control', 'private, no-store');
