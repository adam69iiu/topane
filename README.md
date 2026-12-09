# Topane

See when the UKH football pitch is free and book it in three steps: day, time, confirm.

This is the web app for my CSE304 Human Computer Interface coursework (University of Kurdistan Hewlêr). It was generated with AI from my Figma file (page `07 Final`): the same screens, words, colours (`Brand/…` styles) and font (Plus Jakarta Sans).

Live: https://adam69iiu.github.io/topane/

## The two tasks

1. **See free pitch times:** Home → Book a pitch → pick a day → see the free times.
2. **Book or cancel a pitch time:** pick a free time → Continue → Confirm booking → My bookings → open a booking → Cancel booking.

## Good to know

- It is a front end only. There is no server and no login. The week (2–6 November 2026) and the taken times are demo data, the same as in the Figma screens.
- Your bookings are saved in this browser (localStorage). **Account → Reset demo data** puts everything back to the start.
- Built with plain HTML, CSS and JavaScript. No build step: open `index.html` from any static server.

## Files

- `index.html`, `styles.css`, `app.js`: the app.
- `icons.js`: the icons and logo exported from the Figma components.
- `fonts/`: Plus Jakarta Sans (SIL Open Font License, see `fonts/OFL.txt`).
