# Module Federation vs Web Components — High Level Answers

---

## 1. Does Web Component allow Shell and MFE to run different Angular versions?

**Yes.** Unlike Module Federation where Webpack's shared scope enforces version alignment, a Web Component is a native browser custom element — the shell has no visibility into what framework or version built it. Each MFE bundles its own Angular independently.

**One caveat:** zone.js patches global browser APIs, so if both shell and MFE load zone.js you can get conflicts. Build MFEs as **zoneless** to eliminate this entirely.

---

## 2. Can we prevent CSS bleed in Module Federation using component-scoped CSS?

**Yes, but it requires discipline — there is no automatic safety net.** Angular's default `ViewEncapsulation.Emulated` scopes your component styles outward. As long as every MFE team avoids global selectors, bare element styles, and `ViewEncapsulation.None`, bleed is preventable.

**Biggest real risk:** PrimeNG injects theme CSS globally into `<head>`. All teams must align on the same theme loaded once by the shell.

---

## 3. Do Web Components automatically prevent CSS bleed?

**Yes — Shadow DOM gives you browser-enforced isolation for free.** Shell styles cannot leak into the MFE and MFE styles cannot leak out. No team discipline required.

**One nuance:** CSS custom properties (`var(--token)`) intentionally pierce Shadow DOM — use this as your theming mechanism to pass design tokens from shell to MFEs.

---

## 4. Can an MFE override singleton shared libraries with `strictVersion: true`?

**No.** The shell registers its libraries into the shared scope first — first registration wins. An MFE cannot displace or override them. With `strictVersion: true`, any version mismatch throws an immediate runtime error, which is the right behavior because two Angular instances in the same tab will always break things.

---

## 5. If an MFE bundles its own version of a shared library, can it cause runtime problems?

**Yes — and these are the worst kind of failures because they are silent.** The app starts normally but breaks under specific conditions. Two Angular instances breaks DI and change detection. Two RxJS instances breaks Observable piping. Two PrimeNG instances causes CSS conflicts.

## 5. If an MFE bundles its own version of a shared library — broken into two parts:

---

### Part 1 — Angular-Specific Libraries (`@angular/core`, `common`, `router`, `http`)

**Catastrophic and non-negotiable.** Angular was never designed to run two instances in the same browser tab. The failures are deep and systemic:

- Two NgZones fighting over the same global async APIs
- Two separate DI containers — shell's `AuthService`, `UserService` etc. are completely invisible to the MFE
- Change detection running independently — UI gets out of sync
- Router conflicts — shell and MFE navigate against separate router instances

**There is no safe version of this.** Angular-specific libraries must always be singleton and must always be declared as shared by every MFE team. No exceptions.

---

### Part 2 — Third-Party Libraries (`PrimeNG`, `RxJS`, `data-bridge`)

**More nuanced — depends on whether the library crosses the MFE boundary.**

- **RxJS** — Safe if used purely internally within the MFE. Breaks if Observables created in one instance are piped or subscribed to across the boundary, because `instanceof` checks fail between two separate RxJS instances. Since your shell and MFEs likely share data streams, this is a real risk.

- **PrimeNG** — Mostly a CSS problem. Duplicate theme styles injected into `<head>` cause visual inconsistencies. Unlikely to cause JS failures unless components are passed across the boundary.

- **data-bridge** — Entirely depends on its design. If it holds shared state or acts as an event bus, two instances means two completely isolated state containers that will never communicate. Treat it like Angular — must be singleton.

**General rule:** if the library's objects or state ever cross the shell/MFE boundary, it must be shared. If it is purely internal implementation detail of one MFE, a private copy is relatively safe.

`strictVersion: true` only protects libraries both sides declare as shared. A library that an MFE simply omits from its shared config gets privately bundled with no warning.

---

## 6. Can Web Components allow different library versions without causing failures?

**Yes — this is the biggest architectural advantage of Web Components.** Each custom element is self-contained. Incompatible RxJS versions, different PrimeNG versions, even completely different frameworks — none of it causes conflicts because there is no shared scope negotiation.

**The trade-off:** you lose Angular's DI system as a cross-MFE communication mechanism. Teams communicate through browser custom events instead, which is more loosely coupled but also more explicit and framework-agnostic.