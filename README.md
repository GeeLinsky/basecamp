# geelinsky.com

Personal website and dashboard for [geelinsky.com](https://geelinsky.com), built with React, Vite, TypeScript, Tailwind CSS, shadcn/ui, and Supabase.

- **Front page** (`/`): a public page with an introduction, experience timeline, projects and a way to get in touch. It has a sign-in card and a theme picker with 43 color themes.
- **Dashboard** (`/dashboard/...`): personal apps behind a login (FuelUp, TimesUp, PeakOut and others). It loads only when opened, so the front page stays light.

See [AGENTS.md](AGENTS.md) for the architecture, roles, and conventions.

## Run it

```
npm i
npm run dev
```

The app needs a `.env` file with the Supabase connection details:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

## Scripts

| Command           | What it does                                                    |
| ----------------- | --------------------------------------------------------------- |
| `npm run dev`     | Start the dev server                                            |
| `npm run build`   | Type-check and build for production                             |
| `npm run preview` | Serve the production build locally                              |
| `npm run lint`    | Lint the code                                                   |
| `npm run test:e2e` | Browser tests (Playwright) against the production build        |

## Tests

`npm run test:e2e` builds the site and runs the checks in Chromium, Firefox, Safari (WebKit), an Android phone and an iPhone. They cover the front page, the theme picker, the sign-in card, accessibility (axe), the search and sharing files, and that the front page does not download dashboard code. The first run needs the browsers once: `npx playwright install`.

The same checks run on GitHub for every push and pull request (`.github/workflows/ci.yml`). Dependabot opens weekly pull requests for package updates.

## Things worth knowing

- **Themes:** the theme list is in `src/components/theme/themes.ts` and the colors are in `src/theme.css`. The front page only uses theme colors and corner sizes, so every theme works. The choice is saved in `localStorage` under `theme`, and light or dark under `color`.
- **Link previews and icons:** the tags and structured data (Person) are in `index.html`. `public/` holds `og-share.jpg`, the tab icons, `robots.txt` and `sitemap.xml`. If you change the share image, give it a new file name so chat apps and social sites fetch it again.
- **Hosting headers:** `customHttp.yml` sets security headers and long caching for built files on AWS Amplify. It does not touch DNS or email.
- **Client project previews:** the screenshots in `src/assets/images/projects/*-preview.webp` are of the live sites. Retake them when a site changes.
- **Resume:** `public/files/Garrett Polinsky's Resume.pdf`.
- **Supabase:** migrations are in `supabase/migrations/` and edge functions in `supabase/functions/`.
