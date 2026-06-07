# Design System & PrimeNG — Architecture Guide

This document explains how the design system and PrimeNG are implemented in this project, how they work together, and how styling flows across the shell and remote micro-frontends.

---

## Table of Contents

1. [Theory: What is a Design System?](#1-theory-what-is-a-design-system)
2. [How the Design System Works](#2-how-the-design-system-works)
3. [How the Design System and PrimeNG Work Together](#3-how-the-design-system-and-primeng-work-together)
4. [How They Work in the Shell vs MFE](#4-how-they-work-in-the-shell-vs-mfe)
5. [How Dark and Light Themes Work](#5-how-dark-and-light-themes-work)
6. [How a PrimeNG Component in the MFE Gets Its Styles](#6-how-a-primeng-component-in-the-mfe-gets-its-styles)

---

## 1. Theory: What is a Design System?

A design system is a shared language between design and engineering. Rather than hardcoding colors, spacing, and typography into every component individually, you define them once as **design tokens** — named variables that represent visual decisions — and every component in every application consumes those tokens. When you change a token value, every consumer updates automatically.

### Two Layers of Tokens

This project uses two separate token systems that need to coexist:

| Layer | Prefix | Owner | Scope |
|---|---|---|---|
| **Design System tokens** | `--ds-*` | This codebase | Custom components, layout, sidebar |
| **PrimeNG tokens** | `--p-*` | PrimeNG's `ThemeService` | PrimeNG components only |

Each system manages its own CSS custom properties. The job of the integration layer is to make both systems share the same visual language without one overriding the other.

---

## 2. How the Design System Works

### Token Definition — `_tokens.scss`

All design tokens live in `shell/src/styles/design-system/_tokens.scss`. They are defined as CSS custom properties on `:root` (light mode defaults) with overrides scoped to `[data-theme='dark']`.

```scss
/* shell/src/styles/design-system/_tokens.scss */

:root, [data-theme='light'] {
  --ds-bg-surface:         #ffffff;
  --ds-text-primary:       #0f172a;
  --ds-border-color:       #e2e8f0;
  --ds-table-row-hover:    #f1f5f9;
  /* ... */
}

[data-theme='dark'] {
  --ds-bg-surface:         #1e293b;
  --ds-text-primary:       #f1f5f9;
  --ds-border-color:       #1e293b;
  --ds-table-row-hover:    #253047;
  /* ... */
}
```

Because these are CSS custom properties on `:root` (the `<html>` element), they are inherited by **every element in the entire DOM** — including elements rendered by remote MFE components. No additional configuration is needed for a remote to consume them.

### Token Categories

| Category | Prefix | Examples |
|---|---|---|
| Backgrounds | `--ds-bg-*` | `--ds-bg-app`, `--ds-bg-surface`, `--ds-bg-surface-2` |
| Text | `--ds-text-*` | `--ds-text-primary`, `--ds-text-secondary`, `--ds-text-tertiary` |
| Borders | `--ds-border-*` | `--ds-border-color`, `--ds-border-color-strong` |
| Colors | `--ds-color-*` | `--ds-color-primary`, `--ds-color-danger`, `--ds-color-success` |
| Shadows | `--ds-shadow-*` | `--ds-shadow-sm`, `--ds-shadow-md` |
| Table | `--ds-table-*` | `--ds-table-row-bg`, `--ds-table-row-hover`, `--ds-table-border` |
| Sidebar | `--ds-sidebar-*` | `--ds-sidebar-bg`, `--ds-sidebar-text-active` |
| Spacing | `--ds-space-*` | `--ds-space-2`, `--ds-space-4`, `--ds-space-6` |
| Typography | `--ds-font-*` | `--ds-font-size-sm`, `--ds-font-weight-semibold` |

### Global Stylesheet Loading — `styles.scss`

The shell's `angular.json` points to a single entry stylesheet:

```json
"styles": ["src/styles/styles.scss"]
```

`styles.scss` imports all design system partials in order:

```scss
/* shell/src/styles/styles.scss */

@import 'primeicons/primeicons.css';      /* icon font */
@import 'design-system/tokens';           /* --ds-* CSS variables */
@import 'design-system/typography';       /* font scale, heading styles */
@import 'design-system/spacing';          /* spacing scale */
@import 'design-system/components';       /* .ds-btn, .ds-card, etc. */
@import 'design-system/primeng';          /* targeted PrimeNG overrides */
```

This produces a single compiled `styles.css` file that the browser loads before any JavaScript runs.

---

## 3. How the Design System and PrimeNG Work Together

### Two Separate Style Systems

PrimeNG 21 manages its own styles entirely through a `ThemeService` that runs at application bootstrap time. It injects a `<style>` block directly into `document.head` containing hundreds of `--p-*` CSS custom properties. Every PrimeNG component then reads those variables at render time.

The design system (`--ds-*`) and PrimeNG (`--p-*`) are therefore two parallel CSS variable systems living in the same DOM. They do not directly reference each other — the alignment between them is controlled entirely through the PrimeNG preset.

### The Preset — `app.config.ts`

The preset (`definePreset`) is a configuration object that tells PrimeNG's `ThemeService` what values to inject for its `--p-*` variables. It acts as the bridge between the two systems.

```typescript
/* shell/src/app/app.config.ts */

const UnifiedTheme = definePreset(Aura, {
  primitive: {
    borderRadius: { md: '6px', lg: '8px', /* ... */ }
  },
  semantic: {
    primary: {
      500: '{blue.500}',
      600: '{blue.600}',
      /* ... all blue shades */
    },
    colorScheme: {
      light: {
        primary: { color: '{blue.600}', contrastColor: '#ffffff' },
        surface: {
          0:   '#ffffff',    /* = --ds-bg-surface      */
          50:  '#f8fafc',    /* = --ds-bg-surface-2    */
          100: '#f1f5f9',    /* ≈ --ds-bg-app          */
          200: '#e2e8f0',    /* = --ds-border-color    */
          300: '#cbd5e1',    /* = --ds-border-color-strong */
          /* ... */
        }
      },
      dark: {
        primary: { color: '{blue.400}', contrastColor: '{surface.0}' },
        surface: {
          0:   '#f1f5f9',   /* = --ds-text-primary dark  */
          400: '#64748b',   /* = --ds-text-tertiary dark */
          800: '#253047',   /* = --ds-table-row-hover dark */
          900: '#1e293b',   /* = --ds-bg-surface dark    */
          950: '#0f172a',   /* = --ds-bg-app dark        */
          /* ... */
        }
      }
    }
  }
});
```

The values in the surface palette are set to the **exact same hex codes** as the corresponding `--ds-*` tokens. This is how PrimeNG components end up visually matching the rest of the design system without the two variable systems needing to reference each other.

### Why Not Reference `var(--ds-*)` Directly in the Preset?

PrimeNG's preset system is evaluated at JavaScript runtime before CSS custom properties are resolved. The preset values are plain strings — they go through PrimeNG's own token resolution (the `{token.name}` syntax), not through CSS `var()`. You cannot write `surface.0: 'var(--ds-bg-surface)'` in the preset; it would be treated as a literal string, not a CSS reference.

The alignment must therefore be maintained as matching hardcoded values in both places.

### PrimeNG Overrides — `_primeng.scss`

Some things cannot be expressed through the preset API — for example, styling a specific class added to a menu item from application code. These go in `shell/src/styles/design-system/_primeng.scss`:

```scss
/* _primeng.scss */

/* Danger-colored items in p-menu (class added by app code) */
.p-menu .danger-item .p-menuitem-content {
  color: var(--ds-color-danger);
  .p-menuitem-icon { color: var(--ds-color-danger); }
}

/* Table header appearance override */
.p-datatable-thead > tr > th {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
```

**Critical rule:** Never use `!important` here and never override `padding`, `margin`, or `border-radius` on PrimeNG elements — PrimeNG 21 calculates these from its own token system, and overriding them with fixed values breaks the component's internal layout.

### Why `cssLayer` Must NOT Be Used

PrimeNG offers a `cssLayer` option that wraps all PrimeNG styles in a CSS `@layer`. This is designed for use with Tailwind CSS, where layers control utility override order. **Without Tailwind this is destructive.** CSS layers have lower cascade priority than unlayered styles. The global reset in `styles.scss`:

```scss
*, *::before, *::after {
  margin: 0;
  padding: 0;
}
```

…is unlayered. If PrimeNG styles are in a layer, this `*` reset wins over every PrimeNG component's internal `padding` and `spacing` rules — regardless of specificity — because unlayered CSS always outranks layered CSS in the cascade. Every component would render with zero spacing and look completely unstyled.

The shell's `app.config.ts` therefore has no `cssLayer` option:

```typescript
providePrimeNG({
  theme: {
    preset: UnifiedTheme,
    options: {
      darkModeSelector: '[data-theme="dark"]'
      /* no cssLayer */
    }
  }
})
```

---

## 4. How They Work in the Shell vs MFE

### Architecture Overview

```
Browser (single DOM)
│
├── shell (port 4200)
│   ├── Compiled CSS: styles.css  ← --ds-* tokens live here
│   ├── Angular app: bootstrapped with providePrimeNG()
│   │   └── ThemeService injects <style> block with --p-* variables
│   └── <router-outlet>
│       └── [lazy loaded component from remote]
│
└── remote-loan-pipeline (port 4201)
    ├── remoteEntry.js  ← webpack module federation manifest
    └── chunk files     ← component code only (no bootstrap, no styles.css)
```

The remote is **not a full application** when embedded in the shell. It is a collection of Angular component classes loaded dynamically. The shell's `<router-outlet>` renders remote components into the **same DOM tree** as the shell. This has two important consequences:

1. The shell's compiled `styles.css` (with all `--ds-*` tokens) is already loaded in the browser. Remote components that use `var(--ds-bg-surface)` in their SCSS get the correct value automatically — the CSS custom properties inherit down the DOM tree.

2. The shell's Angular injector is the root injector. Services provided at root (like `ThemeService`) are shared with any component rendered in the shell's component tree, including remote components.

### How PrimeNG Is Shared (Module Federation Singleton)

Both the shell and the remote have PrimeNG as a dependency. Without configuration, webpack would bundle two separate copies of PrimeNG — one in the shell's main chunk and one in the remote's chunk. This would cause the remote's PrimeNG components to use a different `ThemeService` instance that has never been initialized, resulting in zero styles.

Both `webpack.config.js` files declare PrimeNG as a **singleton shared module**:

```javascript
/* shell/webpack.config.js and remote-loan-pipeline/webpack.config.js */

shared: {
  ...shareAll({ singleton: true, strictVersion: false, requiredVersion: 'auto' })
}
```

- **`singleton: true`** — only one copy of each package is allowed to exist in the browser at a time. The first app to load wins; subsequent apps reuse that copy.
- **`strictVersion: false`** — allows sharing even if patch versions differ between `package.json` files. With `true`, any version mismatch causes webpack to load a second copy, defeating the singleton.
- **`requiredVersion: 'auto'`** — reads the required version from each app's `package.json` automatically.

**What happens at runtime:**
1. Browser navigates to shell (port 4200)
2. Shell bootstraps → `providePrimeNG()` runs → PrimeNG's `ThemeService` initializes → injects `<style>` block with all `--p-*` variables into `document.head`
3. User navigates to `/loan-pipeline` → shell calls `loadRemoteModule({ remoteEntry: 'http://localhost:4201/remoteEntry.js', ... })`
4. Browser fetches `remoteEntry.js` from port 4201 — this is a manifest of chunk files, not a full app
5. Webpack's module federation runtime sees that PrimeNG is already loaded as a singleton → **skips loading the remote's PrimeNG bundle** → uses the shell's already-initialized copy
6. `LoanPipelineEntryComponent` class is returned and rendered inside the shell's `<router-outlet>`
7. The remote's PrimeNG components (`p-table`, `p-button`, etc.) reference `--p-*` variables that are already in the DOM from step 2 → components render correctly

### The Remote's `app.config.ts` Is Never Used in Shell Context

The remote has its own `app.config.ts` with `providePrimeNG()`. This configuration is **only used when the remote runs standalone** at `localhost:4201`. When the remote is embedded in the shell:

- The remote's `bootstrap.ts` and `AppComponent` are never executed
- Only `LoanPipelineEntryComponent` (the exposed component) is instantiated
- Angular's DI resolves all services from the **shell's root injector**
- The remote's `providePrimeNG()` is never called — the shell's is used

```
Shell context:                    Standalone context:
──────────────────────────────    ──────────────────────────────
Shell AppComponent                Remote AppComponent
  └── ThemeService (root)           └── ThemeService (root)
  └── PrimeNG ThemeService            └── PrimeNG ThemeService
        ↓ initialized                       ↓ initialized
  └── <router-outlet>               └── <router-outlet>
        └── LoanPipelineEntry               └── LoanPipelineEntry
              (uses shell's                       (uses remote's
               ThemeService)                       ThemeService)
```

---

## 5. How Dark and Light Themes Work

### The Mechanism: `data-theme` Attribute

Theme switching is implemented via a single HTML attribute on `<html>`. Everything else — both `--ds-*` tokens and PrimeNG's `--p-*` tokens — reads from that attribute.

```typescript
/* shell/src/app/services/theme.service.ts */

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<Theme>('light');

  constructor() {
    // Restore from localStorage, or detect OS preference
    const saved = localStorage.getItem('ds-theme') as Theme | null;
    if (saved) {
      this.theme.set(saved);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      this.theme.set('dark');
    }

    // Reactively write data-theme attribute whenever theme signal changes
    effect(() => {
      document.documentElement.setAttribute('data-theme', this.theme());
      localStorage.setItem('ds-theme', this.theme());
    });
  }

  toggleTheme(): void {
    this.theme.update(t => t === 'light' ? 'dark' : 'light');
  }
}
```

When `toggleTheme()` is called, the Angular signal updates, the `effect()` fires, and `data-theme` is set to `"dark"` or `"light"` on `<html>`.

### How `--ds-*` Tokens React

The token file uses attribute selectors that match the `data-theme` attribute:

```scss
:root, [data-theme='light'] {
  --ds-bg-surface: #ffffff;
}

[data-theme='dark'] {
  --ds-bg-surface: #1e293b;
}
```

When `data-theme="dark"` is set on `<html>`, the `[data-theme='dark']` block activates and overrides the `:root` values for every `--ds-*` variable that has a dark override. Because CSS custom properties cascade and inherit, every element in the DOM immediately sees the new values — no re-render is required.

### How PrimeNG's `--p-*` Tokens React

PrimeNG's `ThemeService` is configured with `darkModeSelector: '[data-theme="dark"]'`:

```typescript
providePrimeNG({
  theme: {
    preset: UnifiedTheme,
    options: {
      darkModeSelector: '[data-theme="dark"]'
    }
  }
})
```

At initialization, `ThemeService` injects a `<style>` block into `document.head` that looks approximately like this:

```css
/* Injected by PrimeNG ThemeService at bootstrap */

:root {
  /* Light mode --p-* variables */
  --p-surface-0: #ffffff;
  --p-surface-900: #1e293b;        /* resolved from preset */
  --p-content-background: #ffffff; /* resolved from {surface.0} */
  --p-button-background: #2563eb;  /* resolved from {primary.color} */
  /* hundreds more... */
}

[data-theme="dark"] {
  /* Dark mode --p-* variables — same names, different values */
  --p-surface-0: #f1f5f9;
  --p-surface-900: #1e293b;
  --p-content-background: #1e293b; /* resolved from {surface.900} */
  --p-button-background: #60a5fa;  /* blue.400 for dark */
  /* hundreds more... */
}
```

When `data-theme="dark"` activates, the CSS `[data-theme="dark"]` block overrides all the `--p-*` variables for elements under `<html>`. Every PrimeNG component immediately re-renders with the dark palette because all their visual properties are read from these CSS variables.

### Theme Switching Flow (End to End)

```
User clicks "Dark Mode" toggle in header
  ↓
HeaderComponent calls ThemeService.toggleTheme()
  ↓
theme signal: 'light' → 'dark'
  ↓
effect() fires → document.documentElement.setAttribute('data-theme', 'dark')
  ↓
Browser activates [data-theme='dark'] CSS selector blocks
  ↓
  ├── --ds-* variables update (from _tokens.scss)
  │     → custom components (sidebar, header, layout) re-paint
  │
  └── --p-* variables update (from PrimeNG's injected <style>)
        → all PrimeNG components (p-table, p-button, p-select, ...) re-paint
```

No JavaScript code re-runs, no Angular change detection is triggered for the theme change itself. The entire visual update is handled by the CSS engine in a single frame.

### Theme in Standalone Mode (MFE Only)

When the remote runs at `localhost:4201` without the shell, it bootstraps its own application using `remote-loan-pipeline/src/app/app.config.ts`. This config also calls `providePrimeNG()` with `darkModeSelector: '[data-theme="dark"]'`. The remote has its own `ThemeService` (or could have one) that writes `data-theme` to its own `<html>`. Everything works the same way — just isolated to the remote's own document.

---

## 6. How a PrimeNG Component in the MFE Gets Its Styles

This is the most important question to understand in an MFE architecture. The answer involves four layers that all must work correctly.

### Layer 1: Module Federation Singleton (same code)

When the shell loads the remote, webpack's module federation runtime intercepts the import of `primeng/button`, `primeng/table`, etc. Because PrimeNG is declared as `singleton: true` in both webpack configs, the runtime **returns the same module object** that the shell already loaded — the remote's own copy is discarded.

```
Shell requests primeng/button   → webpack loads it → exports ButtonModule class
Remote requests primeng/button  → webpack sees it's a singleton → returns the SAME ButtonModule class
```

This means `p-button` in the remote is literally the **same class** as `p-button` in the shell. There is only one `ButtonComponent` class in memory.

### Layer 2: Angular Dependency Injection (same service instances)

PrimeNG's internal components (`ButtonComponent`, `TableComponent`, etc.) inject services like `PrimeNGConfig` and `ThemeService` from Angular's DI. Since both shell and remote share the same PrimeNG module (Layer 1), and the remote components are instantiated inside the shell's component tree (rendered in `<router-outlet>`), they resolve services from the **shell's root injector**.

The shell called `providePrimeNG()` in its `ApplicationConfig`, which registered `PrimeNGConfig` and `ThemeService` in the root injector. When the remote's `p-button` asks Angular for `PrimeNGConfig`, Angular walks up the injector tree, finds it in the root, and returns the shell's already-initialized instance.

```
Remote's p-button
  inject(PrimeNGConfig)
    → walk injector tree upward
    → reaches shell's root injector
    → returns shell's PrimeNGConfig (which has the preset loaded)
```

### Layer 3: PrimeNG ThemeService (styles already injected)

When the shell bootstrapped, `ThemeService.init()` ran and appended a `<style>` block to `document.head` containing all the `--p-*` CSS custom properties for both light and dark modes (scoped under `[data-theme="dark"]` for dark variants).

This `<style>` block exists in the DOM **before** the remote component is ever rendered. It applies to every element in the document, including elements that don't exist yet. When `p-button` renders its HTML, the `--p-button-background`, `--p-button-color`, etc. variables are already available in the cascade.

```
document.head
  <link href="styles.css">          ← shell's compiled CSS (--ds-* tokens, primeicons)
  <style>                           ← injected by PrimeNG ThemeService at bootstrap
    :root { --p-*: ...; }
    [data-theme="dark"] { --p-*: ...; }
  </style>
```

### Layer 4: Component Encapsulation (no style isolation)

Angular's default style encapsulation for a component is `ViewEncapsulation.Emulated`. This means the component's SCSS is scoped to that component using generated attribute selectors. However, PrimeNG components use `ViewEncapsulation.None` — their styles are global. PrimeNG's components do not embed their own styles; instead, all styles come from the `ThemeService`-injected `<style>` block.

When `p-button` renders this HTML:
```html
<button class="p-button p-component">
  <span class="p-button-label">Import Loans</span>
</button>
```

The global `--p-*` variables apply to `.p-button` through normal CSS inheritance and the cascade. There is no encapsulation barrier preventing the global `<style>` from reaching inside a remote component.

### Complete Trace: One PrimeNG Component in the MFE

```
remote-loan-pipeline/src/app/components/pipeline-overview/pipeline-overview.component.html
  <button pButton label="Import Loans" severity="secondary">
                                            ↓
  Angular instantiates ButtonComponent (from shared singleton primeng/button)
                                            ↓
  ButtonComponent calls inject(PrimeNGConfig) → resolved from shell's root injector
                                            ↓
  ButtonComponent renders:
    <button class="p-button p-button-secondary ...">...</button>
                                            ↓
  Browser applies CSS from document.head <style> block:
    .p-button-secondary {
      background: var(--p-button-secondary-background);  /* #f1f5f9 or dark value */
      color: var(--p-button-secondary-color);
    }
                                            ↓
  --p-button-secondary-background resolves to the value injected by ThemeService
  which was derived from the preset's surface palette
  which was set to match --ds-bg-surface-2 (#f8fafc in light, #253047 in dark)
                                            ↓
  Button renders with correct theme colors. ✓
```

### What Breaks Each Layer (and the fixes applied)

| Layer | What breaks it | Fix |
|---|---|---|
| 1 — Singleton | `strictVersion: true` causes version mismatch → two PrimeNG copies | `strictVersion: false` in both webpack configs |
| 2 — DI | Remote bootstraps its own app, provides its own `PrimeNGConfig` | Remote is loaded via `loadRemoteModule`, not bootstrapped — shell's DI is used |
| 3 — Style injection | `cssLayer` wraps `--p-*` styles in `@layer primeng` → unlayered global CSS reset overrides everything | Remove `cssLayer` option from `providePrimeNG()` in shell |
| 4 — Cascade | `--p-*` surface scale inverted for dark mode → PrimeNG components render with light-mode colors in dark | Corrected the dark surface palette in the preset to match Aura's semantic expectations |

---

## Quick Reference: File Map

| File | Purpose |
|---|---|
| `shell/src/styles/design-system/_tokens.scss` | All `--ds-*` CSS custom properties, light + dark values |
| `shell/src/styles/design-system/_components.scss` | `.ds-btn`, `.ds-card` etc. — custom components using `--ds-*` tokens |
| `shell/src/styles/design-system/_primeng.scss` | Targeted PrimeNG structural overrides (no spacing, no padding) |
| `shell/src/styles/styles.scss` | Global entry — imports all partials, global reset, layout |
| `shell/src/app/app.config.ts` | `definePreset(Aura, {...})` — aligns `--p-*` values to DS palette |
| `shell/src/app/services/theme.service.ts` | Writes `data-theme` to `<html>`, persists to localStorage |
| `shell/webpack.config.js` | `singleton: true, strictVersion: false` — enforces PrimeNG sharing |
| `remote-loan-pipeline/webpack.config.js` | Same sharing config + CORS headers for dev server |
| `remote-loan-pipeline/src/app/app.config.ts` | Used only in standalone mode — mirror of shell preset |
| `remote-loan-pipeline/src/app/remote-entry/entry.component.ts` | Exposed component — the only entry point when loaded by shell |
