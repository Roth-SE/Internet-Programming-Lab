// Moves the keyboard and screen reader focus to the page's main heading.
// A normal website does this by itself (each page is a new load); a single-page app must do it in code.
export function focusMainHeading(): void {
  const target =
    document.querySelector<HTMLElement>("main h1") ?? document.querySelector<HTMLElement>("main");
  if (!target) return;
  target.setAttribute("tabindex", "-1"); // so that code can focus it (Tab still skips it)
  target.focus();
}
