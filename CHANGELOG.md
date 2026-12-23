# Changelog

## "Invalid source header" when logging in again

- Logout and session expiry removed the `frontend-source` header as well as the token, so the next login or sign up in the same tab was rejected until the page was reloaded (`Data/Config.js`).

## No more "Request failed with status code 400"

- `lib/requestError.js`: when the server sends no readable reason, show a plain sentence (purchases: check transaction history) instead of Axios's error text.

## Session check, airtime selection, fresh buy dialogs, purchase feedback

- On start-up the saved login is verified with the server. A rejected token signs out and opens login (`lib/session.js`, `expireSession`). If the server cannot be reached, a "Try again" screen keeps the login.
- The login is re-checked when the app returns to the foreground or reconnects (`hooks/useSessionHeartbeat.js`). Any request answered with a dead session signs out. Tabs stay in step.
- Guests no longer call `GET /user`.
- Airtime: "You selected: {network}" under the network logos (`components/products/SelectedNetwork.jsx`).
- Closing a buy dialog (data, airtime, airtime PIN, cable, electricity, education, bulk SMS) starts it again from the first step (`hooks/useResetOnClose.js`).
- A dialog closes only when the order was accepted (a failed one could close it, or reopen a closed one). After a failure the PIN box is cleared for another try.
- One purchase request at a time per product (was data only).
- Progress text while an order is being delivered (`components/products/PurchaseProgress.jsx`).

## Social media services

- New Social Media product: pick a service, enter link and quantity, confirm with PIN, follow order progress.
- The tile is hidden while the super admin has the product turned off.
- Transactions list shows social media orders.

## Lost-connection message now says how fast it failed

- `lib/requestError.js` / `buyServices`: the "we lost connection" message ends with a short tag such as `(ERR_NETWORK, 4s)`: the error code and how many seconds the request waited. Failing within a second or two points at the buy host being blocked / unreachable on that network; failing after 20-60s points at the connection being dropped while waiting for the provider.

## Buy button: always show what happened (dropped connection, timeout, proxy page, rate limit)

Symptom (seen on Airtel): the buy button spun, then stopped with no message. The error dialog only opened when the server answered with `{ error: [...] }`; a dropped connection, a timeout, a 502/504 HTML page or a plain-text answer produced nothing, and the customer could not tell whether they had been charged.

- New `lib/requestError.js`: `toErrorList(err, { purchase })` turns any failed request into the `[{ msg, param }]` list `GlobalModals` already shows, and `isUnconfirmed(err)` says when the outcome is unknown (no answer, timeout, 502/503/504/524). For an unknown purchase the message tells the customer it may still be processing and to check transaction history before retrying.
- `Data/Actions/GeneralAction.js` `buyServices` (data, airtime, cables, electricity, education, bulk SMS, biz, airtime pin): always dispatches the error dialog, refreshes the wallet balance when the outcome is unknown, and uses a 100s request timeout so it never hangs forever. The old 429/405 toast (it pushed the raw response into a toast) is removed; the dialog now carries those answers.
- `features/Products/data.js`: only one data purchase request at a time. The PIN box submits on the 4th digit and the button could be tapped again during a slow purchase.

## API screen: test key, webhook, base URLs; reseller sees the API price

- `features/Products/data.js`: a reseller's price in the buy dialog (and the "Reseller" column) is `apiPrice`, then `resellerPrice`,
  then `price`, matching what the backend now charges.
- `views/app/documentation.jsx` is now thin and renders the new `features/ApiAccess` panel: live key and test key (hidden by default,
  show/copy), webhook URL (save / remove, errors from the server shown as toasts), the live and sandbox base URLs, the rate tier the
  user is on, and the list of endpoints. Generating new keys asks for confirmation because it replaces both keys.
- The endpoint list and notes on the API screen follow the new public contract (`Token` header, `/user/`, `/data/`, `/topup/`, `/billpayment/`, requery by reference, network ids, 24h duplicate protection).
- New files: `constants/apiAccess.js` (URLs from `REACT_APP_GATEWAY_URL` / `REACT_APP_SANDBOX_URL`, endpoint list, rate notes),
  `hooks/useApiAccess.js` (copy, webhook save/remove), `features/ApiAccess/{index,KeyRow,WebhookCard,EndpointsCard}.jsx`.

## Wallet page: sheet / drawer, new fund button, manual funding hidden
- **Bottom sheet on phones, side drawer on larger screens:** new `components/ui/SideDrawer.jsx` (right-hand panel, slides in,
  closes on backdrop / Esc / X) and `components/ui/ResponsiveDrawer.jsx`, a drop-in for `ModalComponents` that renders the
  existing `BottomSheet` below 768px and `SideDrawer` above it. Every modal in `features/Wallets/index.jsx` now uses it
  (fund wallet, choose provider, card checkouts, wallet transfer, move to wallet, wallet details, manual accounts, top-up).
  The old `ModalComponents` import is left commented in place. Styles: `.sd-*` and `.fund-hint` in `styles/theme.css`.
- **Fund button:** "# Virtual account" now reads **Tap here to fund wallet** (the # icon is gone, old markup kept in a comment).
- **Fund drawer:** titled "Fund wallet" and opens with "Generate account or transfer to any account here to auto fund your wallet".
  The account generation / linked-account blocks below it are unchanged.
- **Manual funding button commented out, not deleted** (restore steps are in the comment). The `ManualAccounts` drawer and its
  state are untouched; `FiHash` / `FiUpload` imports were dropped from the import line because nothing renders them now.

## Client round: dashboard, wallet ID, buy data / airtime flow
- **Dashboard home:** the Notifications, Products and Total expenses cards are hidden. Commented out (JSX + their imports),
  not deleted, in `features/Dashboard.jsx`.
- **Wallet page:** the Wallet ID + Copy block is hidden (commented out in `features/Wallets/index.jsx`). The balance
  re-fetch that used to be keyed on the wallet ID is kept, because the page still needs the balance.
- **Buy data / Buy airtime open straight away:** `/products/data` and `/products/airtime` open the buy dialog on arrival;
  the "Buy data" / "Buy airtime" button reopens it after closing.
- **Data: network, then category, then number.** New `components/products/GroupedDataNetworkList.jsx`: pick a network
  (MTN, GLO, AIRTEL...), then only that network's categories (XTRA, 4U, CG, AWOOF...) appear, then plan and phone number.
  A network with a single category selects it automatically; changing the category clears the previously chosen plan.
  The old flat picker (`DataNetworkList`) is left in place and commented out in `features/Products/data.js`.
- **Sheet on mobile:** new `components/ui/ResponsiveModal.jsx` (+ `hooks/useIsMobile.js`, below 768px). Phones get the
  existing `BottomSheet`, tablets / desktops keep the dialog. Used by buy data and buy airtime.
  After a successful purchase the form and step are now reset, so reopening the dialog no longer shows the previous
  confirm / PIN screen (data: `buy` + step, airtime: step; the form was already cleared there).
  The picker shows a "Selected: GLO · AWOOF" line (with the network logo) as feedback once a network is chosen.
  `BottomSheet` now carries `data-no-ptr` so pulling down inside a sheet does not trigger pull-to-refresh.

## Landing nav name no longer cut off + 4 hero buttons
- **Nav:** the company name was single-line with `text-overflow: ellipsis` (and `max-width: 9ch` below 380px), so
  "Durable Telecommunications" ended in "...". It now wraps onto up to two lines (smaller font on phones, `overflow-wrap`
  as a last resort on very narrow screens); the logo block flexes and the Log in / Sign up buttons stay fixed-size.
  (`styles/landing.css`)
- **Hero:** new `components/landing/components/HeroActions.jsx` - **Log in** + **Register** on the first row,
  **App Store** + **Google Play** badges on the second. Rendered in both hero layers (like the copy) so it inverts
  with the scroll circle; the clipped light copy is `tabIndex -1` and click-through, so only the real one is clickable.
- **Placeholders:** `STORE_LINKS` in `constants/landing.js` - set the `href` of `appstore` and `playstore` (currently `"#"`).
- **Register** now comes before **Log in** in the hero.
- **"Click to Install" button removed from the hero** (client request). Only the `<InstallCta />` mount in `Hero.jsx` is gone;
  the PWA system (`usePwaInstall`, `InstallCta`, `InstallSheet`, service worker, `.hero-install` styles) is untouched, so
  the button can be restored by re-adding `<InstallCta />` inside the hero `<section>`.

## Pinch-zoom disabled (app-like PWA feel)
- `app/layout.jsx` viewport: `maximumScale: 1`, `userScalable: false` (Android / Chrome).
- `styles/theme.css`: `html, body { touch-action: pan-x pan-y }`. iOS Safari ignores `user-scalable=no`, but honours
  `touch-action`, so this is what stops pinch and double-tap zoom there. Scrolling, horizontal table scroll and the
  pull-to-refresh gesture are unaffected.

## Product pages pick up admin changes without a re-login

- **Cause:** categories, networks, data plans, electricity discos, cable and education plans were fetched once at login
  and never again, so an open session (a PWA can stay open for days) never saw admin edits.
- `constants/catalog.js` (new): which catalogs each product page depends on (airtime, recharge cards, data, electricity,
  cable, education, CG wallet, converter).
- `hooks/useCatalogRefresh.js` (new), mounted in `components/layout/AppShell.jsx`: refreshes the current page's catalogs
  when you open it and when the tab / installed app returns to the foreground or the network comes back. Throttled to one
  refresh per loader per 45s (on top of the 30s HTTP window and the backend's 60s cache), so traffic stays tiny. A failed
  refresh keeps what is on screen.
- Needs the matching `durable-backend` change: the server-side cache of these lists used to survive admin edits for up to an hour.

## Landing "Tap to Install" button + install bottom sheet
A gold **Tap to Install** (desktop: **Click to Install**) button now sits in the landing hero, above the Scroll hint. It opens a
bottom sheet titled **Install {app name} on your {device}** (iPhone, iPad, Android phone, Android tablet, Windows PC, Mac,
Chromebook, Linux PC). What the sheet offers depends on the device:

| Device / state | Sheet shows |
|---|---|
| Android, Windows, Mac, Linux, ChromeOS (Chromium, install prompt available) | **Install app** button -> fires the browser's native install dialog; the sheet closes on accept / dismiss |
| iPhone / iPad | 3 steps for **Safari's own Share button** + a look-alike of the "Add to Home Screen" row to find, and **Got it**. Non-Safari iOS browsers get an "open in Safari" hint |
| No install prompt available (already installed, Firefox / desktop Safari, `next dev`) | Browser-menu steps + an "Already installed? open it from..." note, so the button is never a dead end |
| Already running as the installed app, or just installed (`appinstalled`) | Button hidden |

Note: iOS gives websites no way to open "Add to Home Screen". `navigator.share` was tried first, but on a real iPhone it opens a
generic share sheet WITHOUT that action (it exists only in Safari's own Share menu, far down the list), so it is not used on iOS.
`install()` now returns `"instructions"` on iOS, which also makes the mobile banner open its steps modal instead of that sheet.
The browser only fires the install prompt on a production build with the service
worker registered, so test with `pnpm build && pnpm start`, not `pnpm dev`.

- **NEW `src/components/ui/BottomSheet.jsx`**: reusable bottom sheet (portal, slide-up / slide-out, blurred backdrop, swipe-down on the
  handle to dismiss, Esc, backdrop tap, page scroll lock, focus moved in and restored, centred card on wide screens,
  reduced-motion safe). Drag is written straight to the DOM (no re-renders).
- **NEW `src/components/pwa/InstallSheet.jsx`**: the sheet content (prompt / ios / manual modes above).
- **NEW `src/components/pwa/InstallCta.jsx`**: the hero button + sheet state; closes itself when the app gets installed.
- **NEW `src/constants/install.js`**: button labels, benefit chips and all step copy (edit wording here).
- `src/lib/pwa.js`: `detectEnvironment()` also returns `deviceName` and `iosSafari`.
- `src/hooks/usePwaInstall.js`: also returns `mode` (`prompt` | `ios` | `manual`) and `showInstallCta`. Existing fields and the
  mobile banner / desktop top-bar button behave exactly as before.
- `src/components/landing/components/Hero.jsx`: renders `<InstallCta />` above both text layers (the scroll-inversion circle never
  covers or duplicates the button).
- `src/styles/landing.css` (`.hero-install`) and `src/styles/theme.css` (`.bs-*`, `.install-sheet-*`, `.install-benefits`): styles.
  Sheet is glass (blur + saturate) with an opaque fallback; z-index 2500 (above modals, below pull-to-refresh and toasts).


## v2.0.0 – App Makeover

Colours were sampled from the brand screenshot (the earlier violet `#6d28d9` was too light and blue).

| Token | Old | New | Role |
|---|---|---|---|
| `--brand` | `#6d28d9` | `#3c0b5b` | primary buttons, active nav, links |
| `--brand-strong` / `--brand-deep` | `#5b21b6` / `#2e1065` | `#2c0845` / `#220636` | hover, gradient start |
| `--brand-bright` (new) | – | `#7535dc` | gradient end, focus ring, spinner, highlights |
| `--gold` (new) | – | `#d4a72c` | accent: badge, fund-wallet / sign-up CTAs |
| `--canvas` / `--brand-soft` | `#f7f5fc` / `#f3edff` | `#f8f5fc` / `#f3ebfa` | page background / tints |
| `--ink` | `#1a1230` | `#1f0a33` | text |

- Balance card and landing hero use the same diagonal gradient as the brand page (deep plum top-left to bright violet
  bottom-right) with soft decorative circles; "Fund wallet" and "Create free account" use the gold accent.
- Landing hero is now a dark gradient panel with a gold "Airtime · Data · Bills" badge.
- Bootstrap `--bs-primary` / link / info colours, spinners, password eye icon, Education tile (gold) updated.
- PWA: `theme_color`, browser `themeColor` and the offline page now use `#3c0b5b`.

## Landing page
- **NEW `src/styles/landing.css`**: styles for the Hero / Services / About / Benefits components (they had no CSS). Glassmorphism on the nav, service cards, hero chips and footer, over soft colour orbs, using the existing `--brand`, `--gold`, `--glass` tokens. Mobile-first, `prefers-reduced-motion` respected, opaque fallback when `backdrop-filter` is unsupported.
- `src/styles/theme.css`: removed the old `.landing*` / `.feature-*` / `.reason*` block (moved to landing.css, rest of file untouched). `.pill` and `.btn-outline-light-glass` now live in landing.css.
- `src/app/layout.jsx`: imports `landing.css`.
- `landing/Landing.jsx`: now composes `Hero`, `Services`, `About`, `Benefits` (the old inline sections are gone); store links moved into the footer. `REASONS` in `constants/landing.js` is no longer used by the page (left in place).
- `components/About.jsx`, `Benefits.jsx`: images are `loading="lazy"`, `decoding="async"`, have width/height (no layout shift) and request 640px / q70 instead of 800px / q80 (smaller payload).
- `components/Services.jsx`: the decorative arrow was a `<button>` that did nothing; it is now an `aria-hidden` span.

## PWA install / launch



- `src/lib/http.js` (new), installed in `AppRoot`: identical in-flight GETs now share one network request (login bootstrap +
  page effects + React StrictMode double effects). Catalog data only (settings, use-case, network, plans, categories, billers,
  FAQs, manual banks) is also reused for 30 s. Balances, transactions and notifications are never cached; any non-GET request
  clears the window; the cache key includes the auth token.
- `loadUser` (`Data/Actions/AuthActions.js`): the 16 requests fired at once after login are now staged. Dashboard data
  (balance, settings, use-case, notifications, recent activity) goes first; the remaining catalogs follow three at a time, most-used
  first (`src/lib/taskPool.js`, new). Same requests, same store updates, no data removed.
- `Products` hub: removed 6 transaction-history requests per visit. Every product page already loads its own history on mount.

## 1.1.0 – Purple theme, persistent shell, PWA

### Theme
- Brand colour switched from blue to **purple** (`#6d28d9`, derived from the logo). All legacy blue/teal tokens
  (`--dark-blue`, `--light-blue`, gradients, Bootstrap `--bs-primary`/`--bs-info`, spinners, password eye icon) now resolve
  to the purple palette; neutrals are tinted purple. Balance card uses a violet gradient.
- Product tile accents re-picked to sit well next to purple (violet, fuchsia, indigo, rose, teal, green, amber).

### Fixes (dev-log errors)
- `legacy.css`: `summary::webkit-details-marker` -> `summary::-webkit-details-marker` (the Turbopack "Parsing CSS source code failed" warning).
- `Data/Context.js`: `useSelector(state => state)` returned the root store, triggering react-redux's
  "returned the root state" warning and re-rendering on *every* store change. It now selects only the 29 slices the
  context exposes, with `shallowEqual`.

### Layout
- The shell (sidebar, top bar, bottom nav, support button, footer) now lives in `src/app/layout.jsx` via `AppEntry`,
  so it is mounted once and **never remounts on route change**; only the page (`RouteView` -> `PageRouter`) swaps.
- `PageRouter` no longer shows the full-screen loader while a background `loadUser()` refresh runs for an already
  signed-in user (that used to cover the nav). Full-screen loader is kept for first boot only.
- Bottom nav is now ~98 % opaque with a stronger blur and a soft shadow, so page content no longer shows through it.
- Top bar respects iOS/Android safe-area insets in standalone mode.

### Footer
- "Developed and Maintained by Drexx Technologies" shown at the foot of every app page and every guest page
  (landing, login, register, privacy, terms…).

### PWA
- `src/app/manifest.js` (name from `REACT_APP_NAME`, standalone display, purple theme colour, shortcuts for airtime, data and wallet).
- Icons generated from the supplied logo: `public/icons/` (192, 512, maskable-512, apple-touch-icon, favicon).
- `public/sw.js` + `public/offline.html`: conservative worker – caches only `/_next/static` and icons, shows an offline page
  when navigation fails, **never** caches API calls, HTML or non-GET requests. Registered in production builds only.
- Install UX (`components/pwa/*`, `hooks/usePwaInstall.js`, `lib/pwa.js`):
  - **Android:** banner "<App> feels better in a mobile experience." with **Install App** (native prompt).
  - **iOS:** same banner with **Add to Home Screen**, which opens the iOS share sheet (where that action lives) and falls
    back to a 3-step guide.
  - **Desktop (Chrome/Edge):** an install icon in the top bar. The browser's own address-bar install icon also appears.
  - Hidden once installed / running standalone; closing the banner snoozes it for 7 days.
- `next.config.mjs`: no-cache headers for `/sw.js`.



### Framework
- Migrated from Create React App + react-router to **Next.js (App Router)**.
- One optional catch-all route (`src/app/[[...slug]]/page.jsx`) resolves every original URL
  (`/dashboard`, `/products/airtime`, `/wallets/referral`, `/products/cgwallet/:id` …) through
  `src/config/routes.js`, a direct port of the old `PageRender` rules (same auth redirects).
  Pages are code-split with `next/dynamic`.
- The app renders client-side only (same as the CRA build): it relies on the localStorage token and the Redux store.
- `src/lib/router.js`: tiny shim (`Link`, `useNavigate`, `useParams`, `useLocation`, `useSearchParams`) so all
  feature modules keep their logic untouched – only the import path changed.
- `next.config.mjs` exposes every `REACT_APP_*` variable to the browser, so your existing `.env` works unchanged.
- **Backend untouched.** All API calls, Redux actions/reducers and axios config are the originals.

### UI / layout
- New shell: collapsible left sidebar (desktop), glass top bar, **bottom tab bar + "More" sheet (mobile)**.
- New dashboard: balance hero card, 3 stat tiles, quick actions, light calendar, recent transactions.
- Products hub, transactions summary tiles, error page, success/error dialogs, empty states restyled.
- Support links (WhatsApp / email / socials) collapsed into a single help button.
- New minimalist public landing page (replaces the 15 marketing templates) and auth card layout.
- `src/styles/theme.css` re-skins the legacy bootstrap classes (`btn-primary1`, `form-control`, tables,
  pagination, modals …) so the forms/pages that were not rewritten match the new look.
- **Avatar:** unique, deterministic **DiceBear** SVG per user (seeded by user id/email), generated locally
  (no network request). Used in the top bar and Settings. An uploaded avatar always wins.

### Fixes / cleanups
- `redux-thunk` default import → named import; `createStore` → `legacy_createStore` (Redux 5 / thunk 3); devtools only in dev.
- Removed global `*:focus { outline: none; box-shadow: none }` (broke keyboard accessibility) and the global
  `* { font-size: 14px }` reset that forced every element to 14px.
- `useValidation` (Data/useFetch.js): no longer throws `Cannot read properties of undefined (reading 'forEach')`
  when a request fails without a server response (offline / timeout).
- Dashboard "be informed" pop-up: the 2s `setTimeout` is now cleared on unmount.
- Logged-in `/` redirect uses `replace` so the Back button no longer bounces to `/`.
- Removed a leftover `console.log` in the logout/idle handler.
- Modals no longer depend on reactstrap/bootstrap JS (React 19 safe); OTP input is dependency-free.

### Dependencies
- Removed: `react-scripts`, `react-router-dom`, `reactstrap`, `jquery`, `aos`, `react-document-meta`,
  `react18-otp-input`, `recharts`, `framer-motion`, `typewriter-effect`, `react-scroll`, `uuid`,
  `tailwindcss`, testing libs, bootstrap JS.
- Added: `next`, `@dicebear/core`, `@dicebear/collection`.
- Kept: React, Redux stack, axios, moment, react-calendar, react-paginate, react-to-print, react-idle-timer,
  react-paystack, flutterwave-react-v3, react-toastify, react-spinners, react-icons, bootstrap (CSS only).
- All versions use `latest`; run `npm install` once and commit the generated lockfile to pin them.
- `.npmrc` sets `legacy-peer-deps=true` because some payment SDKs still declare React 18 peer ranges.
