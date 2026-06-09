import { createApplication } from '@angular/platform-browser';
import { createCustomElement } from '@angular/elements';
import { appConfig } from './app/app.config';
import { WcDemoComponent } from './app/wc-demo/wc-demo.component';

// Bootstrap a headless Angular application (no DOM bootstrap), then register
// the root component as a native custom element.
// The element is available globally as <wc-change-detection-demo>.
(async () => {
  const app = await createApplication(appConfig);
  const WcDemoElement = createCustomElement(WcDemoComponent, { injector: app.injector });
  customElements.define('wc-change-detection-demo', WcDemoElement);
})();
