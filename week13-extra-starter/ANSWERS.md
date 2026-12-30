# Week 13 extra: explain it

2 to 4 sentences each.

1. `GET /books` sent 14 queries before B1 and 2 after. What is the N+1 problem? What happens to the number of
   queries when `pageSize` goes from 12 to 50, before and after your fix?

   The N+1 problem happens when code fetches a list of N records in one query and then runs a separate query for each record to load related data (here, 1 count query + 1 books query + 1 author query per book). Before the fix, increasing `pageSize` from 12 to 50 makes the query count jump from 14 to 52 (1 + 1 + 50). After the fix, joining `books` with `authors` fetches all authors in the same query, so the total stays constant at 2 queries regardless of `pageSize`.

2. Q4 (`title LIKE '%moon%'`) did not get much faster with your indexes. Why not? And why not simply add an
   index on every column?

   A standard B-tree index is sorted from the beginning of each string, so a leading wildcard (`'%moon%'`) prevents SQLite from jumping to a matching range and forces it to scan every title. Adding an index on every column is wasteful because every `INSERT`, `UPDATE`, and `DELETE` must update all of those indexes, making writes slower. Unused indexes also take up extra storage and memory without speeding up reads.

3. `/genres` has `public, max-age=86400`, `/books` has `no-cache` and `/reservations` has `private, no-store`.
   Explain each choice in one sentence. What could go wrong if `/reservations` had `max-age=86400`?

   `/genres` uses `public, max-age=86400` because the genre list is public data that almost never changes, so browsers and shared caches can safely reuse it for a day. `/books` uses `no-cache` because the catalog can change at any time, so the browser can store a copy but must revalidate it with the server (via ETag) before using it. `/reservations` uses `private, no-store` because it contains personal student data that should never be stored in any cache. If `/reservations` had `max-age=86400`, users would see stale reservation lists for up to a day, and on a shared computer or proxy cache another student could even see someone else's personal reservations.

4. In the starter, Lighthouse did not complain about the search box (D4), and it never noticed the card that
   only worked with a mouse (D6). Why can a tool miss these? Name one more check that only a person can do.

   Automated tools only inspect static HTML and CSS, so Lighthouse accepts a `placeholder` as a name for the search box and cannot tell that a `<div>` with a JavaScript `@click` handler is supposed to be interactive. They cannot verify how the app actually feels and works when operated by keyboard or screen reader. Another check only a person can do is testing whether the focus ring is visible, the `Tab` order is logical, and the layout stays usable at 200% zoom.

5. Why does a single-page app need code to move the focus after a click on a link (D10), when a normal
   website with one HTML file per page does not?

   In a normal multi-page website, clicking a link loads a new HTML document, so the browser automatically resets focus to the top of the page and reads the new title. In a single-page app, JavaScript swaps components inside the same document without reloading, so focus stays behind (or gets lost when the clicked element disappears) unless code explicitly moves it to the new page's heading.
