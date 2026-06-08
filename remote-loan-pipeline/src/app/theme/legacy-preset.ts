import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';

/**
 * Legacy theme preset — represents the PrimeNG theme from the old shell.
 * Uses violet as the primary color to make the scope effect visually obvious.
 * Surface palette matches the design system tokens so backgrounds are consistent;
 * only interactive/primary-colored elements look different.
 */
export const LegacyPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50:  '{violet.50}',
      100: '{violet.100}',
      200: '{violet.200}',
      300: '{violet.300}',
      400: '{violet.400}',
      500: '{violet.500}',
      600: '{violet.600}',
      700: '{violet.700}',
      800: '{violet.800}',
      900: '{violet.900}',
      950: '{violet.950}'
    },
    colorScheme: {
      light: {
        primary: {
          color:         '{violet.600}',
          contrastColor: '#ffffff',
          hoverColor:    '{violet.700}',
          activeColor:   '{violet.800}'
        },
        highlight: {
          background:      '{violet.50}',
          focusBackground: '{violet.100}',
          color:           '{violet.700}',
          focusColor:      '{violet.800}'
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
          color:         '{violet.400}',
          contrastColor: '{surface.0}',
          hoverColor:    '{violet.300}',
          activeColor:   '{violet.200}'
        },
        highlight: {
          background:      'rgba(139, 92, 246, 0.16)',
          focusBackground: 'rgba(139, 92, 246, 0.24)',
          color:           '{violet.300}',
          focusColor:      '{violet.200}'
        },
        surface: {
          0:   '#f1f5f9',
          50:  '#e2e8f0',
          100: '#cbd5e1',
          200: '#94a3b8',
          300: '#94a3b8',
          400: '#64748b',
          500: '#475569',
          600: '#334155',
          700: '#334155',
          800: '#253047',
          900: '#1e293b',
          950: '#0f172a'
        }
      }
    }
  }
});
