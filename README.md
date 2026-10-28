# Coffioli

A scroll-driven, 3D coffee-making journey built with Next.js and React Three Fiber. Choose your Arabica/Robusta blend, roast, black/milk/cream base, flavor, drink style, and hot or iced finish across six full-screen animated steps. Your choices become the final cup.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Checks

```bash
npm run typecheck
npm run build
```

## Cloudflare Workers

Use `npm run build` as the build command and `npx wrangler deploy` as the deploy command. Wrangler can set up the OpenNext Cloudflare adapter on the first deployment.

Production builds use `.next`, the output directory expected by OpenNext. Local development uses `.next-dev` so a running development preview does not conflict with production builds on Windows.

The abstract coffee scenes are built procedurally in `components/CoffeeCanvas.tsx`. Recipe types and compatible drink styles are in `lib/recipe.ts`, the six scroll-driven choices are in `app/page.tsx`, and the responsive styling is in `app/globals.css`.
