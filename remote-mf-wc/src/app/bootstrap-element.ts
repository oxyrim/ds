import { createApplication } from '@angular/platform-browser';
import { createCustomElement } from '@angular/elements';
import { appConfig } from './app.config';
import { MfWcRootComponent } from './mf-wc-root.component';

// =============================================================================
// MODULE-FEDERATION-EXPOSED ENTRY  (exposes: './web-component')
//
// This is the module the shell receives from loadRemoteModule(). It does NOT
// export an Angular component — Module Federation here is only the delivery
// mechanism. The actual UI is a native custom element bootstrapped from a
// headless Angular 20 application (createApplication, no DOM bootstrap).
//
//   Shell  --MF-->  registerMfWcElement()  -->  customElements.define(<mf-wc-remote>)
//
// Because the element renders inside Shadow DOM and the webpack config shares
// nothing, this Angular 20 runtime is fully isolated from the Angular 21 shell.
// =============================================================================

/** Tag name the shell renders once the element is registered. */
export const MF_WC_TAG = 'mf-wc-remote';

let registration: Promise<string> | null = null;

/**
 * Idempotently bootstrap the Angular 20 app and register <mf-wc-remote>.
 * Safe to call multiple times (e.g. revisiting the route in the shell) — the
 * first call defines the element, later calls resolve to the same tag.
 */
export function registerMfWcElement(): Promise<string> {
  if (registration) {
    return registration;
  }

  registration = (async () => {
    if (!customElements.get(MF_WC_TAG)) {
      const app = await createApplication(appConfig);
      const element = createCustomElement(MfWcRootComponent, { injector: app.injector });
      customElements.define(MF_WC_TAG, element);
    }
    await customElements.whenDefined(MF_WC_TAG);
    return MF_WC_TAG;
  })();

  return registration;
}
