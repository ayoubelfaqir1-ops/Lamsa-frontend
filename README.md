<img src="docs/readme/banner.webp" alt="Lamsa. Handmade by Moroccan artisans. A marketplace with live auctions, where makers sell their own work." width="100%">

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React_19-111111?style=flat-square&logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-111111?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-111111?style=flat-square&logo=vite&logoColor=white">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS_4-111111?style=flat-square&logo=tailwindcss&logoColor=white">
  <img alt="TanStack Query" src="https://img.shields.io/badge/TanStack_Query-111111?style=flat-square&logo=reactquery&logoColor=white">
  <img alt="Laravel API" src="https://img.shields.io/badge/API-Laravel-B8441A?style=flat-square&logo=laravel&logoColor=white">
</p>

<p align="center">
  <a href="https://lamsa-frontend-drab.vercel.app"><b>Live site</b></a> ·
  <a href="#try-it">Try it</a> ·
  <a href="#the-pages">The pages</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="docs/maquettes/README.md">Maquettes</a> ·
  <a href="https://github.com/ayoubelfaqir1-ops/lamsa">Laravel API</a>
</p>

**Lamsa** (لمسة, "touch") is an online shop for Moroccan craft. Buyers order pieces or bid on them in live auctions. Artisans run their own workshop page, prices, stock and orders.

This is the React frontend. It talks to the [Lamsa API](https://github.com/ayoubelfaqir1-ops/lamsa), a modular Laravel backend.

## The pages

<table>
  <tr>
    <td width="50%"><img src="docs/readme/home.webp" alt="Home page with a video of lanterns"><br><b>Home</b><br>Crafts, new pieces and auctions ending soon.</td>
    <td width="50%"><img src="docs/readme/shop.webp" alt="Shop page with filters"><br><b>Shop</b><br>Search, filter by craft and price, sort.</td>
  </tr>
  <tr>
    <td><img src="docs/readme/auction.webp" alt="Auction page with a timer and a bid box"><br><b>Live auction</b><br>A timer, the current bid and one box to bid.</td>
    <td><img src="docs/readme/product.webp" alt="Product page of a tagine"><br><b>Product</b><br>Photos, stock, the maker and reviews.</td>
  </tr>
  <tr>
    <td><img src="docs/readme/bids.webp" alt="My bids page"><br><b>My bids</b><br>Won, leading or outbid, at a glance.</td>
    <td><img src="docs/readme/studio.webp" alt="Artisan studio overview"><br><b>Artisan studio</b><br>What to do today, sales and best sellers.</td>
  </tr>
</table>

Every page also works on a phone:

<img src="docs/readme/phones.webp" alt="Home, shop, auction, orders and studio on a phone" width="100%">

<sub>Screenshots use practice data and sample photos. All the designs are in <a href="docs/maquettes/README.md">docs/maquettes</a>.</sub>

## Try it

You need Node 22.12 or newer.

```bash
npm install
npm run dev:mock
```

Open http://localhost:5173. This version uses practice data in the browser, so nothing you do is real and a refresh resets it. The password is `password` for every account:

| Log in as | Email | You can |
| --- | --- | --- |
| Buyer | `sara.buyer@lamsa.ma` | Order, bid, review, save favourites |
| Artisan | `artisan@lamsa.ma` | Manage orders, pieces, auctions and the shop page |
| New artisan | `new.artisan@lamsa.ma` | See the page shown while a workshop waits for approval |

To use the live API instead, run `npm run dev`. Orders and bids made there are **real**.

## What it does

| For buyers | For artisans |
| --- | --- |
| Shop with search, filters and favourites | Overview with tasks, monthly sales and best sellers |
| Cart that works before log in | Orders: confirm, ship, deliver, cancel |
| Checkout split by workshop | Pieces: photos, price, stock, show or hide |
| Live auctions and bid tracking | Auctions: create, edit, cancel |
| Order history, cancelling and reviews | Shop page with photo and description |

## How it works

```mermaid
flowchart LR
  pages["Pages<br/>src/features"] --> query["TanStack Query<br/>all API data"]
  pages --> guest["Visitor cart<br/>in the browser"]
  query --> client["API client<br/>src/api"]
  client -->|"npm run dev"| api["Lamsa API<br/>Laravel"]
  client -->|"npm run dev:mock"| mock["Practice API<br/>src/mocks"]
  types["openapi/api.json"] -.->|"generated types"| client
  api -.->|"live bids, optional"| query
```

**One place for API data.** TanStack Query holds every answer from the API. Whatever belongs to the signed-in person sits under the `['me', ...]` key and is removed at log out.

**Types come from the backend.** `openapi/api.json` is exported from Laravel, and `npm run api:types` turns it into TypeScript. If a field changes, the build shows where.

**The cart starts before log in.** A visitor's cart lives in the browser, then moves into the account:

```mermaid
sequenceDiagram
  actor V as Visitor
  participant A as App
  participant L as Lamsa API
  V->>A: Adds a tagine
  Note over A: Saves it in the browser
  V->>A: Goes to checkout
  A->>V: Asks to log in
  V->>A: Logs in
  A->>L: POST /auth/login
  A->>L: POST /cart/sync
  A->>L: GET /cart
  A->>V: Checkout, with the tagine still there
```

The cart is only loaded once the move is finished, so no page can see it half empty.

**Bids stay fresh.** Auctions refresh every 5 seconds. With a Laravel Reverb key, new bids arrive over a WebSocket instead.

### Folders

```
src/
  api/            one function that calls the API, and the generated types
  app/            routes and query settings
  components/     ui (buttons, fields, tags) and layout (header, footer)
  features/       one folder per part: auth, catalog, auctions, cart, studio...
  lib/            money, dates, photos, forms, session
  mocks/          the practice API, also used by the tests
  styles/         the design system: colours, font, sizes
docs/maquettes/   the approved designs
```

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app with the live API |
| `npm run dev:mock` | Starts the app with practice data |
| `npm test` | Runs the tests, including a full order and a bid |
| `npm run lint` | Checks the code |
| `npm run build` | Checks the types and builds the site into `dist/` |
| `npm run preview` | Opens the built site on http://localhost:4173, with the live API |
| `npm run api:types` | Rebuilds the types after you replace `openapi/api.json` |

GitHub Actions runs lint, tests and build on every pull request to `main`.

## Put it online

The repository is ready for [Vercel](https://vercel.com): import it and deploy. `vercel.json` sends page addresses to the app and forwards `/api` to the backend, so the browser needs no CORS rule.

On another host, do the same two things, or set `VITE_API_URL` to the full API address and add the site to `FRONTEND_URL` in the backend.

<details>
<summary><b>Settings</b></summary>
<br>

All `VITE_` values end up in the browser, so never put a secret there. To change one on your computer only, create `.env.development.local`.

| Setting | What it does |
| --- | --- |
| `API_PROXY_TARGET` | The backend behind `npm run dev` and `npm run preview`, for example `http://localhost:8000` |
| `SITE_URL` | Address of the site, for the picture shown with shared links. Vercel fills it in by itself |
| `VITE_API_URL` | Address of the API |
| `VITE_STORAGE_URL` | Address of uploaded photos |
| `VITE_GOOGLE_CLIENT_ID` | Shows "Continue with Google" once set |
| `VITE_REVERB_APP_KEY`, `VITE_REVERB_HOST` | Live bids over WebSocket |
| `VITE_CARD_PAYMENTS` | Shows card payment. Keep `false` until the API supports it |
| `VITE_SAMPLE_PHOTOS` | Replaces the seeder's random photos with sample photos |

</details>

<details>
<summary><b>What is not there yet</b></summary>
<br>

Most of these wait for the API.

| Missing | What the app does for now |
| --- | --- |
| Card payment, and paying for a won auction | Cash on delivery. A won auction shows "You won" |
| Forgotten password | No link on the log in page |
| A page after the email link | The link answers with JSON. It should redirect to `/email-confirmed` |
| A list of stores, and pieces by store | Works the makers out from the whole catalogue |
| Photo upload for auctions | Artisans choose from the photos of their pieces |
| Bid history | Shows the highest bid and the number of bids |
| Reviews from real buyers only | Shows the form on delivered orders, but the API accepts anyone who is logged in |
| Admin pages | Not designed yet. The API already has the routes |

The log in token is kept in `localStorage`, which a script injected in the page could read. The app never shows HTML written by users. A Sanctum cookie session would be stricter.

</details>

## Branches

`main` always works. Each change has its own branch (`feature/...`, `fix/...`, `chore/...`, `docs/...`) and is merged with a merge commit. Commit messages say what and where: `feat(cart): ...`, `fix(studio): ...`.

## About

By **Ayoub El Faqir** · [GitHub](https://github.com/ayoubelfaqir1-ops) · [LinkedIn](https://www.linkedin.com/in/ayoub-elfaqir-27b40b386/)

I built the [Laravel API](https://github.com/ayoubelfaqir1-ops/lamsa) and directed the design. The first version of this frontend was built with AI assistance (Claude).

The product photos and the hero video are samples for the demo.
