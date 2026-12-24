# Lamsa frontend

The Lamsa shop, live auctions and artisan studio, in React. It uses the [Lamsa API](https://lamsa-api.duckdns.org).

## Start

You need Node 22.12 or newer.

```bash
npm install
npm run dev        # with the live API
npm run dev:mock   # with practice data, no internet needed
```

Then open http://localhost:5173.

`npm run dev` uses the **live** API: accounts, orders and bids made there are real. To use a backend on your computer, create `.env.development.local` with `API_PROXY_TARGET=http://localhost:8000`.

Practice accounts for `npm run dev:mock` (password: `password`). A page refresh resets the data.

| Account | Email |
| --- | --- |
| Buyer | `sara.buyer@lamsa.ma` |
| Maker | `artisan@lamsa.ma` |
| Maker waiting for approval | `new.artisan@lamsa.ma` |

## Commands

| Command | What it does |
| --- | --- |
| `npm run build` | Checks the types and builds the site into `dist/` |
| `npm run preview` | Opens the built site |
| `npm test` | Runs the tests |
| `npm run lint` | Checks the code style |
| `npm run api:types` | Rebuilds the API types after you replace `openapi/api.json` |

## Tools

React 19, TypeScript, Vite, React Router, TanStack Query, Tailwind CSS 4, Vitest, MSW (practice API).

## Folders

```
openapi/api.json     The API description from the backend
src/api/             One function that calls the API, and the generated types
src/app/             Routes and query settings
src/components/ui/   Buttons, fields, tags and other small parts
src/components/layout/  Header, footer, page shell
src/features/        One folder per part of the shop: its pages, queries and rules
src/lib/             Small helpers: money, dates, photos, forms, session
src/mocks/           The practice API
src/styles/index.css The design system: colours, fonts, sizes
```

A feature never keeps a copy of API data: TanStack Query holds it. Everything about the signed-in person sits under the `['me', ...]` key and is removed at log out.

## Branches

`main` always works. Each change has its own branch and is merged with a merge commit.

- `feature/...` for new things, `fix/...` for corrections, `chore/...` for tools and settings
- Commits: `feat(cart): ...`, `fix(auth): ...`, `chore: ...`, `test: ...`

## Settings

Copy names from `.env.example`. All `VITE_` values end up in the browser, so never put a secret there.

| Setting | What it does |
| --- | --- |
| `VITE_API_URL` | Address of the API. Set the full address in production |
| `VITE_STORAGE_URL` | Address of uploaded photos |
| `VITE_GOOGLE_CLIENT_ID` | Shows "Continue with Google" once set |
| `VITE_REVERB_APP_KEY`, `VITE_REVERB_HOST` | Live bids. Without them, auctions refresh every 5 seconds |
| `VITE_CARD_PAYMENTS` | Shows card payment. Keep `false` until the API supports it |
| `VITE_SAMPLE_PHOTOS` | Replaces the seeder's picsum photos with sample photos |

## Before going online

- The host must send every address to `index.html`, because the browser handles the routes.
- Add the site's address to `FRONTEND_URL` in the backend, or the browser blocks the calls (CORS).
- Replace the sample photos in `public/samples` and the hero video, or check that you may use them.
- The log in token is kept in `localStorage`. It is simple and works with the API's Bearer tokens, but a script injected in the page could read it. Never render HTML that comes from users. A stricter option is a Sanctum cookie session, which needs a backend change.

## What the API doesn't offer yet

The app works around these or leaves them out.

| Missing in the API | What the app does |
| --- | --- |
| Card payment | Cash on delivery only |
| Paying for a won auction | Shows "You won", without a payment button |
| Forgotten password | No link on the log in page |
| A list of stores, and pieces by store | Works the makers out from the whole catalogue. Slow with many pieces |
| Photo upload for auctions | Makers choose from the photos of their pieces |
| Bid history | Shows the highest bid and the number of bids |
| Photo and slug in order items | Looks them up in the catalogue |
| Several crafts in one filter | One craft and one price range at a time |
| A page after the email link | The link answers with JSON. It should redirect to `/email-confirmed`, or `/email-confirmed?status=invalid` |
| Reviews only from real buyers | Shows the form on delivered orders, but the API accepts anyone who is logged in |
| `/broadcasting/auth` in the CORS paths | Needed for live bids from another domain |

The admin side isn't part of this app.
