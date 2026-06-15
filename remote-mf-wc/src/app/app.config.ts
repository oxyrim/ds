import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { APP_BASE_HREF } from '@angular/common';
import { provideRouter, withEnabledBlockingInitialNavigation } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';
import { routes } from './app.routes';

/**
 * The path the shell mounts this remote under (its startsWith matcher prefix).
 * Used as the router base href when embedded so the WC's internal routes are
 * written into the browser URL as /mf-wc/shipments, /mf-wc/analytics, …
 */
export const MF_WC_PREFIX = '/mf-wc';

/**
 * Detect the base href at bootstrap time so the SAME bundle works in both modes:
 *   - embedded in the shell  → URL is /mf-wc/...  → base href '/mf-wc'
 *   - standalone (port 4204) → URL is /          → base href '/'
 * The router then writes its routes into the real browser URL relative to it.
 */
export function detectBaseHref(): string {
  const path = window.location.pathname;
  return path === MF_WC_PREFIX || path.startsWith(MF_WC_PREFIX + '/') ? MF_WC_PREFIX : '/';
}

// Emerald primary palette so this remote is visually distinct from the shell
// (blue) and the loan-pipeline remote — making it obvious which runtime drew
// the UI when both are on the page.
const MfWcPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50:  '{emerald.50}',  100: '{emerald.100}', 200: '{emerald.200}',
      300: '{emerald.300}', 400: '{emerald.400}', 500: '{emerald.500}',
      600: '{emerald.600}', 700: '{emerald.700}', 800: '{emerald.800}',
      900: '{emerald.900}', 950: '{emerald.950}'
    }
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    // Zoneless — the WC ships NO zone.js (see angular.json polyfills). The shell
    // already loads its own zone.js; a second zone instance inside an embedded
    // @angular/elements component throws NG0909. Going zoneless removes the
    // conflict entirely (the approach recommended in remote-wc-demo/wc.md).
    provideZonelessChangeDetection(),
    // Internal router for the web component, using the real browser URL.
    // With the base href below, internal navigation is reflected in the URL as
    // /mf-wc/... The shell's startsWith('mf-wc') matcher keeps this wrapper
    // mounted for every such sub-route, so the two routers coexist on one URL.
    //
    // Blocking initial navigation: with @angular/elements the router-outlet only
    // connects when the custom element is added to the DOM. Completing the first
    // navigation during bootstrap means the route is already active by then, so
    // the outlet renders it immediately (no zone to retrigger CD afterwards).
    provideRouter(routes, withEnabledBlockingInitialNavigation()),
    { provide: APP_BASE_HREF, useFactory: detectBaseHref },
    providePrimeNG({
      theme: {
        preset: MfWcPreset,
        options: {
          // Match the shell's dark-mode toggle ([data-theme="dark"] on <html>)
          // so this remote follows the shell theme even across the WC boundary.
          darkModeSelector: '[data-theme="dark"]',
          // Wrap this remote's --p-* tokens in a CSS @layer so the shell's
          // unlayered tokens always win if both write to :root.
          cssLayer: { name: 'mf-wc-primeng', order: 'reset, mf-wc-primeng' }
        }
      }
    })
  ]
};
