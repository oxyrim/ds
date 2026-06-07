import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withRouterConfig } from '@angular/router';

import { providePrimeNG } from 'primeng/config';
import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';

import { routes } from './app.routes';

// Custom preset that aligns PrimeNG's design tokens with the Unified Platform design system
const UnifiedTheme = definePreset(Aura, {
  primitive: {
    borderRadius: {
      none: '0',
      xs: '4px',
      sm: '4px',
      md: '6px',
      lg: '8px',
      xl: '12px'
    }
  },
  semantic: {
    primary: {
      50:  '{blue.50}',
      100: '{blue.100}',
      200: '{blue.200}',
      300: '{blue.300}',
      400: '{blue.400}',
      500: '{blue.500}',
      600: '{blue.600}',
      700: '{blue.700}',
      800: '{blue.800}',
      900: '{blue.900}',
      950: '{blue.950}'
    },
    colorScheme: {
      light: {
        primary: {
          color:         '{blue.600}',
          contrastColor: '#ffffff',
          hoverColor:    '{blue.700}',
          activeColor:   '{blue.800}'
        },
        highlight: {
          background:     '{blue.50}',
          focusBackground:'{blue.100}',
          color:          '{blue.700}',
          focusColor:     '{blue.800}'
        },
        surface: {
          0:   '#ffffff',
          50:  '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617'
        }
      },
      dark: {
        primary: {
          color:         '{blue.400}',
          contrastColor: '{surface.0}',
          hoverColor:    '{blue.300}',
          activeColor:   '{blue.200}'
        },
        highlight: {
          background:     'rgba(59, 130, 246, 0.16)',
          focusBackground:'rgba(59, 130, 246, 0.24)',
          color:          '{blue.300}',
          focusColor:     '{blue.200}'
        },
        surface: {
          0:   '#f1f5f9',  // text.color — primary text (near white)
          50:  '#e2e8f0',
          100: '#cbd5e1',
          200: '#94a3b8',  // secondary text / muted
          300: '#94a3b8',
          400: '#64748b',  // placeholder / icon / mutedColor
          500: '#475569',
          600: '#334155',  // input borders
          700: '#334155',  // content borders
          800: '#253047',  // hover backgrounds  ← content.hoverBackground
          900: '#1e293b',  // component backgrounds ← content.background
          950: '#0f172a'   // deepest / form field background ← formField.background
        }
      }
    }
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      routes,
      withRouterConfig({ onSameUrlNavigation: 'reload' })
    ),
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
