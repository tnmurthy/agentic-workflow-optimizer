# Setup

Requires Node.js 20+ (22 LTS recommended).

```bash
npm ci            # install
npm run dev       # http://localhost:5173
npm run test:ci   # run tests once
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

## Deployment

- **Vercel (primary):** connect the repo; framework preset Vite, output `dist`.
- **GitHub Pages:** `.github/workflows/deploy.yml` (runs tests, then publishes `dist`). Custom domain is set by `public/CNAME`.

Fonts (Inter, JetBrains Mono) are bundled via `@fontsource-variable`, so the app makes no third-party font requests.
Live model pricing is fetched from OpenRouter at runtime and falls back to `src/data/llmProviders.js` offline.
