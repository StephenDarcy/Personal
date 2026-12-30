# Frontend

This directory contains the public Next.js application.

## Ownership

- Framework: Next.js App Router.
- Language: TypeScript with strict checking.
- Rendering default: static export or prerendering.
- Design direction: custom design system specific to Stephen Darcy.

## Boundaries

- Do not add server-only frontend behavior unless an ADR approves the runtime change.
- Consume backend APIs through generated clients from `contracts/`.
- Keep generated clients under `src/api/generated/` and do not handwrite backend response shapes.
- Keep public examples and fixtures free of secrets, credentials, and real account IDs.
- Use visual verification evidence for meaningful UI changes once the application exists.

## Generated API Clients

ADR 0010 places generated TypeScript clients in `src/api/generated/`. The runtime status client is generated into `src/api/generated/runtime-status/` from `../contracts/runtime-status.openapi.json`.

Generated output is committed as reviewable public source. The frontend package pins `@hey-api/openapi-ts` and uses the generator's fetch client output for this contract.

Regenerate the committed client:

```powershell
npm run contracts:generate
```

Check for stale committed output without modifying the working tree:

```powershell
npm run contracts:check
```

The drift check regenerates into a temporary directory and compares the temporary output with `src/api/generated/runtime-status/`.

Generated files are included in TypeScript checking and production builds. ESLint ignores `src/api/generated/` because the generator owns that source formatting.

The first safe runtime status consumption point is a future client-side operational evidence integration that reads `/api/v1/health` and `/api/v1/version` after hydration. Do not wire live backend calls into the public app until a follow-up issue explicitly expands the scope.

## Dublin homepage

The static export includes the introduction, GitHub link and contact details. Set `PORTFOLIO_CONTACT_EMAIL` in the build environment or the ignored `frontend/.env.local` to include a public email link. Anyone with the exported HTML can read this address. An absent or invalid address leaves LinkedIn available.

The illustration uses the Dublin clock and local daylight estimates before weather data arrives. The browser requests [Open-Meteo current conditions and sunrise times](https://open-meteo.com/en/docs) for fixed Dublin coordinates. This is a third-party request without credentials or a referrer. The page never asks for the visitor's location. Keep the attribution and check the [terms of use](https://open-meteo.com/en/terms) for the intended deployment.

The weather feed follows the model's quarter-hour updates and can reuse a reading from the current browser tab. Readings expire after 35 minutes. During an outage the clock, manual controls and contact links continue to work. A manual preview hides the observed temperature until the visitor returns to Dublin now.

Run `npm run test:skyline` for the clock, daylight and weather model tests. For visual changes check a short laptop screen and a narrow phone. Check the home, About and Contact views with reduced motion enabled, then try Dawn, Dusk, a weather change and a return to the current conditions.

## Local Commands

```powershell
node --version # Node 22.13.0 or newer
npm install
npm run lint
npm run test:skyline
npm run typecheck
npm run build
npm run accessibility
npm run contracts:generate
npm run contracts:check
```
