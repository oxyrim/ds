import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';

import { routes } from './app.routes';

// Remote uses the same theme preset as the shell.
// When loaded inside the shell, providePrimeNG is already configured as a
// singleton — this config is used only in standalone mode (localhost:4201).
const UnifiedTheme = definePreset(Aura, {
  semantic: {
    primary: {
      50:  '{blue.50}',  100: '{blue.100}', 200: '{blue.200}',
      300: '{blue.300}', 400: '{blue.400}', 500: '{blue.500}',
      600: '{blue.600}', 700: '{blue.700}', 800: '{blue.800}',
      900: '{blue.900}', 950: '{blue.950}'
    },
    colorScheme: {
      light: {
        primary: { color: '{blue.600}', contrastColor: '#ffffff', hoverColor: '{blue.700}', activeColor: '{blue.800}' }
      },
      dark: {
        primary: { color: '{blue.400}', contrastColor: '{surface.900}', hoverColor: '{blue.300}', activeColor: '{blue.200}' }
      }
    }
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideAnimationsAsync(),
    providePrimeNG({
      ripple: true,
      theme: {
        preset: UnifiedTheme,
        options: {
          darkModeSelector: '[data-theme="dark"]'
        }
      }
    })
  ]
};
