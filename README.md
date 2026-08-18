# Get Help Sacramento

Get Help Sacramento is a lightweight, privacy-first directory for free local social services. It includes safety controls for people who may need to leave the site quickly, responsive category and directory views, verified jail and court service links, accessible filters, English/Spanish interface controls, and modular JSON data.

> **Important:** Every organization, phone number, address, and website in this repository is fictional demonstration data. Verify replacement listings with the service provider before any public launch.

## Requirements

- Node.js 22.13 or newer
- npm

## Run locally

From this project directory:

```bash
npm install
npm run dev
```

Open the local address printed in the terminal (normally `http://localhost:3000`). Stop the server with `Ctrl+C`.

Create a production build and run the automated checks with:

```bash
npm run build
npm test
```

`npm test` intentionally runs another production build before the tests.

## Update service listings

Edit `data/resources.json`. Each listing must include:

- `id`, `category`, `name`
- `hotline`, `phone`, `address`, `website`
- `hours`, `description`, `eligibility`
- `is247`, `languages`

This implementation also uses `immediateCrisis`, `walkIn`, and `appointmentRequired` to power the directory filters.

Valid category values are:

- `domestic-violence`
- `human-trafficking`
- `parenting`
- `aging`
- `housing`
- `essentials`

Run `npm test` after every data update. Before launch, call every phone number, visit every website, and confirm hours, eligibility, language access, and safe-location disclosure practices with each provider.

## Test the Quick Exit safety feature

Use a test browser profile so the redirect and storage checks do not interrupt other work.

1. Open the site locally.
2. In the browser console, create temporary test state:

   ```js
   localStorage.setItem("community-link-test", "remove-me");
   sessionStorage.setItem("community-link-test", "remove-me");
   await caches.open("community-link-test").then((cache) =>
     cache.put("/test-entry", new Response("remove-me"))
   );
   ```

3. Click either high-contrast **Quick exit** button.
4. Confirm the browser navigates to `https://www.google.com`.
5. Press the browser Back button. The directory should not return because the exit uses `window.location.replace()`.
6. Type the local site address again, open the console, and verify:

   ```js
   localStorage.getItem("community-link-test");
   sessionStorage.getItem("community-link-test");
   await caches.has("community-link-test");
   ```

   Expected values: `null`, `null`, and `false`. Cache deletion is best-effort and starts before the immediate redirect; unusually slow browsers may finish it shortly after navigation.
7. Return to the site and press `Escape` once. Confirm the warning appears. Press `Escape` again within 1.5 seconds and repeat steps 4–5.
8. Wait more than 1.5 seconds between Escape presses and confirm a single press does not redirect.

## Accessibility and functional test checklist

- Navigate the entire page with only `Tab`, `Shift+Tab`, `Enter`, Space, and Escape.
- Confirm the skip link appears on focus and moves focus past navigation to the directory.
- Confirm every interactive element has a visible focus indicator.
- At 200% browser zoom, verify content reflows without horizontal scrolling.
- Test at approximately 320 px, 768 px, and 1280 px widths.
- Enable reduced-motion preferences and verify scrolling and hover motion are suppressed.
- Search by organization, service, location, or language; then combine category and access filters.
- Switch between English and Spanish and confirm labels, headings, exit messaging, and the document language update.
- Use a screen reader to confirm headings, result counts, filter labels, phone links, and resource details are announced logically.
- Run a WCAG audit with Lighthouse or axe DevTools. Treat automated results as a supplement to keyboard and screen-reader testing.

## Privacy architecture

- No analytics, advertising pixels, external fonts, third-party cookies, or tracking scripts are included.
- Searches and filters stay in memory and are not saved or sent to a server.
- Quick Exit clears `sessionStorage` and `localStorage`, starts removal of Cache Storage and service-worker registrations, and immediately uses `window.location.replace("https://www.google.com")`.
- Keep any future analytics, personalization, authentication, or saved-search feature out of the app unless a specialist safety and privacy review explicitly approves it.

## Deployment

The project is configured for OpenAI Sites through `.openai/hosting.json` and the Sites Vite plugin. Build before each release:

```bash
npm ci
npm run build
npm test
```

Publish the validated build with Sites and keep access private during stakeholder review. Before any public deployment, replace all demo listings, complete provider verification, run a formal WCAG 2.1 AA audit, obtain a survivor-centered safety review, and document an urgent data-correction process.

For deployment to your own Linux server, use the Docker and Caddy package described in [`SELF_HOSTING.md`](SELF_HOSTING.md). It runs the same production build behind automatically managed HTTPS and does not add analytics, trackers, or third-party cookies.

For Amazon S3, follow [`S3_HOSTING.md`](S3_HOSTING.md) and run `npm run build:s3`. Upload the contents of `dist/client/`; the GitHub source ZIP itself is not a deployable website.
