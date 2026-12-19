# Internship board

A responsive, accessible internship board for a fictional organisation (Tarang Learning Collective), built with HTML, CSS and plain JavaScript. No framework and no build step.

## Live demo
- URL: https://nikitajadhav0826-jpg.github.io/internship-board/  *(replace after deploying with GitHub Pages)*

## What it does
- Shows 24 internship cards rendered from `data/internships.json` (IDs INT-101 to INT-124 kept; the 5 official seed records are unchanged)
- Search by role, domain or skill (case-insensitive)
- Filter by domain (dropdown) and work mode (radio buttons); all filters combine
- Live result count that screen readers announce
- Loading, empty ("Clear filters" button) and error ("Retry" button) states
- "View details" opens an accessible dialog; Esc or Close returns focus to the button that opened it

## Run it on your computer
Needs Node.js 22.13 or newer (`node --version`).
```
npx serve .          # or: python -m http.server 8080
```
Open it through a local server, not by double-clicking `index.html` (`fetch()` does not work on `file://`).

## Tests
```
node --test
```
Result: `tests 8, pass 8, fail 0`

## Screenshots
| 360 px | 768 px | Desktop |
|---|---|---|
| ![360](screenshots/360-home.png) | ![768](screenshots/768-home.png) | ![Desktop](screenshots/desktop-home.png) |

| Search | Empty state | Error state | Details dialog |
|---|---|---|---|
| ![Search](screenshots/360-search.png) | ![Empty](screenshots/360-empty-state.png) | ![Error](screenshots/360-error-state.png) | ![Dialog](screenshots/360-dialog.png) |

## Responsive test results
| Check | 360 px | 768 px | Desktop (1280 px) |
|---|---|---|---|
| Columns of cards | 1 | 2 | 3 |
| Sideways scrolling | None | None | None |
| All 24 cards render | Yes | Yes | Yes |
| JavaScript errors | 0 | 0 | 0 |

## Keyboard and accessibility checks
- Skip link to the results; every control reachable with Tab; visible focus ring
- Every input has a `<label>`; radios are in a `<fieldset>` with a `<legend>`
- Buttons are real `<button>` elements; cards are a list of `<li>` with `<h3>` headings under a hidden `<h2>`
- Result count uses `aria-live="polite"`; focus is never moved while typing
- Dialog uses `<dialog>` + `showModal()` (traps focus, Esc closes) and returns focus to the opener
- Card data is rendered with `textContent`, never `innerHTML`
- `prefers-reduced-motion` respected

## Decisions and limits
- Filtering logic lives in `filter.js` as pure functions so it can be unit tested without a browser.
- The search box only reacts to `input` events. Reacting to `change` as well re-rendered the cards when you tabbed away, which dropped keyboard focus. I found and fixed this while testing.
- Next steps: sort by apply-by date, show "closing soon", save filters in the URL, and add an apply form.
