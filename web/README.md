# Holotable Equation Solver

Star-Wars-inspired UI for the CAS calculator package. This Next.js app pairs Chakra UI theming with the existing Python parser so you can enter equations, solve for `x`, and view exact roots alongside cinematic feedback.

![Holotable UI](public/preview.png)

## Project tour

- `app/(site)/page.tsx` – main holotable layout and interaction flow.
- `app/api/solve/route.ts` – serverless endpoint that bridges to the Python solver.
- `components/` – reusable Chakra UI compositions (`EquationInput`, `SolutionCard`, `ColorModeToggle`).
- `theme/system.ts` – Chakra theme tokens for the holotable vibe.
- `app/providers.tsx` – Chakra provider and background effects.
- `lib/` – client helpers for API calls and result formatting.
- `python/solver.py` – subprocess-friendly bridge that calls `cas_calculator.parser`.
- `tests/` – Vitest unit tests (API route contract).
- `e2e/` – Playwright smoke tests for the core flows.
- `scripts/generate-preview.mjs` – creates the screenshot found above.

## Quickstart

```bash
cd web
npm install
npm run dev
```

> **Note**: In some sandboxed environments binding to a port (default 3000) may be blocked. If so, run locally on your machine or adjust firewall settings. The dev server requires Python available as `python3` in your `$PATH`.

Open http://localhost:3000 and fire away. Use the “Switch to Light/Dark” pill in the top-right corner to flip between the two holotable moods.

## Available scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Next.js in development mode (App Router v14). |
| `npm run build` / `npm run start` | Production build & start. |
| `npm run lint` | Next.js ESLint rules. |
| `npm run test` | Vitest unit tests (jsdom, mocked solver). |
| `npm run test:watch` | Vitest watch mode. |
| `npm run e2e` | Playwright test suite (requires ability to start the dev server). |
| `npm run e2e:headed` | Same as above but with a headed browser. |

Installing Playwright browsers is handled automatically (see `package.json` `postinstall`).

## Testing

- Unit tests mock `child_process.spawn` via a global override to cover success, parser errors, invalid solver output, and subprocess failures.
- Playwright e2e tests cover the provided example equations plus error cases.

If your environment prevents binding to a port, the e2e command will fail early with an `EPERM` error. Run locally or point `playwright.config.ts` to a remote dev server when needed.

## Python bridge

The API route launches `python3 python/solver.py` and feeds JSON via stdin:

```json
{
  "expression": "x^2 - 5x + 6 = 0"
}
```

The bridge returns structured data:

```json
{
  "ok": true,
  "degree": 2,
  "coeffs": ["6", "-5", "1"],
  "roots": ["3", "2"],
  "steps": ["Parsed quadratic …"],
  "warnings": []
}
```

Linear/quadratic cases are solved exactly (fractions where possible, decimals otherwise). Higher degrees return a warning.

## Regenerating the preview image

The included screenshot was produced with Playwright:

```bash
cd web
node scripts/generate-preview.mjs
```

Run this after UI tweaks to update `public/preview.png`.

## Troubleshooting

- **`python3` missing** – install Python 3 and ensure `python3` is available in your shell.
- **`EPERM` when starting dev server** – adjust environment sandboxing or run on a different machine; the solver must fork a Python subprocess.
- **Playwright launch errors** – run `npx playwright install --with-deps` manually if the postinstall hook was skipped.

May the roots be with you.
