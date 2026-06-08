import { Injectable, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { ThemeUtils } from '@primeng/themes';
import { LegacyPreset } from '../theme/legacy-preset';

/**
 * Injects a scoped PrimeNG theme into document.head so that PrimeNG
 * components inside [data-theme-scope="legacy"] use the legacy preset
 * while the rest of the shell keeps its own theme.
 *
 * How it works:
 * - ThemeUtils.getCommon() generates the full CSS for a preset.
 * - That CSS normally targets :root/:host (global).
 * - We replace those selectors with [data-theme-scope="legacy"] so the
 *   variables only apply inside the MFE wrapper element.
 * - Dark-mode rules are nested: [data-theme="dark"] [data-theme-scope="legacy"]
 *   so ThemeService's data-theme toggle on <html> still drives dark mode.
 */
@Injectable({ providedIn: 'root' })
export class LegacyThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly STYLE_ID = 'ds-legacy-mfe-theme';
  private readonly SCOPE = '[data-theme-scope="legacy"]';

  inject(): void {
    if (this.doc.getElementById(this.STYLE_ID)) return;

    const result = ThemeUtils.getCommon({
      name: 'legacy',
      theme: {
        preset: LegacyPreset,
        options: { darkModeSelector: '[data-theme="dark"]' }
      }
    });

    const semanticCss: string = result.semantic?.css ?? '';
    const scoped = this.scope(semanticCss);

    const style = this.doc.createElement('style');
    style.id = this.STYLE_ID;
    style.textContent = scoped;
    this.doc.head.appendChild(style);
  }

  remove(): void {
    this.doc.getElementById(this.STYLE_ID)?.remove();
  }

  /**
   * Replaces global selectors produced by ThemeUtils with scope-specific ones.
   *
   * ThemeUtils emits two selector patterns:
   *   :root,:host { ... }                          ← light-mode variables
   *   [data-theme="dark"],:host[data-theme="dark"] { ... }  ← dark-mode variables
   *
   * We replace them with:
   *   [data-theme-scope="legacy"] { ... }
   *   [data-theme="dark"] [data-theme-scope="legacy"] { ... }
   */
  private scope(css: string): string {
    return css
      .replace(/:root,:host/g, this.SCOPE)
      .replace(
        /\[data-theme="dark"\],:host\[data-theme="dark"\]/g,
        `[data-theme="dark"] ${this.SCOPE}`
      );
  }
}
