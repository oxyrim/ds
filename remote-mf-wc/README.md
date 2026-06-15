# remote-mf-wc — Module Federation × Web Component (Angular 20)

A hybrid micro-frontend remote. It is **delivered over Webpack Module Federation**
(the shell loads `remoteEntry.js`) but what it exposes is a **native custom
element** built with `@angular/elements` and rendered inside **Shadow DOM**.

| Concern        | Choice                                                        |
| -------------- | ------------------------------------------------------------- |
| Angular        | 20 (the shell runs Angular 21 — they never share a runtime)   |
| UI library     | PrimeNG 20 (Aura preset, emerald primary)                     |
| Loading        | Module Federation — `loadRemoteModule('./web-component')`     |
| Isolation      | `ViewEncapsulation.ShadowDom` (hard, two-way CSS boundary)    |
| Shared scope   | **none** (`shared: {}`) — full version independence           |
| Routing        | internal Angular Router, **in-memory** (never touches the URL) |
| Dev port       | `4204`                                                        |

## Internal routing

The web component hosts its own Angular Router with three routes:

| Route             | View                                    |
| ----------------- | --------------------------------------- |
| `/shipments`      | dashboard — cards + shipments table     |
| `/shipments/:id`  | shipment detail                         |
| `/analytics`      | aggregates (totals, status breakdown)   |

Because the shell owns `window.location` (it sits at `/mf-wc`), the WC must not
drive the browser URL. `MemoryLocationStrategy`
(`src/app/memory-location-strategy.ts`) keeps all navigation in memory, so the
WC routes freely while the browser URL stays put. Routes are referenced eagerly
(not `loadComponent`) to avoid lazy-chunk publicPath issues across the MF
boundary.

Each routed page is its own `ViewEncapsulation.ShadowDom` component (nested
shadow root) and calls the shared `adoptPrimeNgStyles()` helper so PrimeNG
renders correctly inside its boundary. The root component is a layout shell:
header + nav (`routerLink`) + `<router-outlet>`.

## Why "shared: {}"?

Classic Module Federation aligns versions through a shared singleton scope —
the shell and remote must run the *same* Angular. Here we want the opposite:
the remote bundles its own Angular 20 and isolates itself in Shadow DOM, so it
can evolve independently of the Angular 21 shell. Module Federation is used
purely as the *runtime delivery* mechanism; the Web Component provides the
isolation. See `../remote-wc-demo/wc.md` for the trade-offs.

## How the shell consumes it

```ts
loadRemoteModule({
  type: 'module',
  remoteEntry: 'http://localhost:4204/remoteEntry.js',
  exposedModule: './web-component'
}).then(m => m.registerMfWcElement()); // defines <mf-wc-remote>
```

Then the shell renders `<mf-wc-remote [attr.theme]="..." [attr.title-text]="...">`
and listens for the `mfAction` CustomEvent.

## Communication contract

- **Shell → WC**: HTML attributes — `theme`, `title-text`.
- **WC → Shell**: `CustomEvent('mfAction', { detail: { type, payload } })`.

## Files

- `src/app/bootstrap-element.ts` — the MF-exposed entry; `registerMfWcElement()`
  bootstraps a headless Angular app and defines the custom element (idempotent).
- `src/app/mf-wc-root.component.ts` — root component (Shadow DOM). Also adopts
  PrimeNG's `<head>` stylesheets into the shadow root so PrimeNG renders inside
  the boundary.
- `src/app/app.config.ts` — PrimeNG theme (emerald, `cssLayer`, dark selector),
  `provideRouter(routes)` + `MemoryLocationStrategy`.
- `src/app/app.routes.ts` — the three internal routes (eager components).
- `src/app/memory-location-strategy.ts` — in-memory `LocationStrategy`.
- `src/app/shadow-style-adopter.ts` — reusable PrimeNG → shadow-root adopter.
- `src/app/shipments.service.ts` — shared data + the `mfAction` event subject.
- `src/app/pages/*` — the three routed page components (each ShadowDom).
- `webpack.config.js` — `withModuleFederationPlugin`, `shares nothing`.

## Run standalone

```bash
npm install
npm start        # http://localhost:4204  (standalone harness in index.html)
```
