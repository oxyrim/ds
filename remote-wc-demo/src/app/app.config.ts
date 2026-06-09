import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { providePrimeNG } from 'primeng/config';
import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';

// Minimal WC preset — sets the same primary palette as the shell so tokens
// align when both apps write --p-* variables to :root.
const WcPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50:  '{blue.50}',  100: '{blue.100}', 200: '{blue.200}',
      300: '{blue.300}', 400: '{blue.400}', 500: '{blue.500}',
      600: '{blue.600}', 700: '{blue.700}', 800: '{blue.800}',
      900: '{blue.900}', 950: '{blue.950}'
    }
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    providePrimeNG({
      theme: {
        preset: WcPreset,
        options: {
          // Use the same dark-mode selector as the shell so both respond
          // to the same [data-theme="dark"] toggle on <html>.
          darkModeSelector: '[data-theme="dark"]',
          // Wrap all WC PrimeNG tokens in a CSS @layer so the shell's
          // higher-priority rules always win when both write to :root.
          cssLayer: { name: 'wc-primeng', order: 'reset, wc-primeng' }
        }
      }
    })
  ]
};
