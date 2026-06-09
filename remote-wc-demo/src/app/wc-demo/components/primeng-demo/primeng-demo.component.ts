import {
  Component, OnInit, OnDestroy, AfterViewInit, ElementRef,
  ViewEncapsulation, inject
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { BadgeModule } from 'primeng/badge';
import { TooltipModule } from 'primeng/tooltip';
import { NgClass, NgIf } from '@angular/common';

/**
 * Demonstrates THREE Shadow DOM + PrimeNG problems and their fixes.
 *
 * Problem 1 — Style injection mismatch
 *   PrimeNG injects component CSS into <head> at runtime.
 *   Shadow DOM is opaque to document styles → PrimeNG components
 *   render without structural CSS (layout, padding, border-radius broken).
 *   Fix: adopt <head> PrimeNG stylesheets into the shadow root via
 *        Constructable Stylesheets + MutationObserver.
 *
 * Problem 2 — Token conflict (two PrimeNG instances writing to :root)
 *   Shell's providePrimeNG() writes --p-* tokens to :root.
 *   WC's providePrimeNG() also writes --p-* tokens to :root.
 *   Last initialiser wins → WC can clobber the shell's brand tokens.
 *   Fix: wrap WC tokens in a CSS @layer (cssLayer option) so shell's
 *        unlayered rules always take priority.
 *
 * Problem 3 — Overlays escape the shadow root
 *   Tooltip, Dialog, Popover append their DOM to document.body — outside
 *   the shadow root. They inherit none of the shadow styles.
 *   Fix: [appendTo]="shadowRoot" where supported; otherwise accept the
 *        limitation (overlays use global PrimeNG theme from :root).
 */
@Component({
  selector: 'app-primeng-demo',
  standalone: true,
  imports: [ButtonModule, TagModule, BadgeModule, TooltipModule, NgClass, NgIf],
  template: `
    <div class="pg-demo">

      <!-- PROBLEM 1 BANNER -->
      <div class="pg-demo__problem">
        <span class="badge badge--red">Problem 1</span>
        <strong>Style injection mismatch</strong>
        PrimeNG injects CSS into <code>&lt;head&gt;</code> — Shadow DOM blocks it.
        The buttons below start unstyled until the fix runs.
      </div>

      <!-- PrimeNG buttons — will look broken before fix, correct after -->
      <div class="pg-demo__row">
        <p-button label="Primary"  severity="primary"  size="small" />
        <p-button label="Success"  severity="success"  size="small" />
        <p-button label="Warning"  severity="warn"     size="small" />
        <p-button label="Danger"   severity="danger"   size="small" />
        <p-button label="Secondary" severity="secondary" size="small" />
        <p-button label="Help"     severity="help"     size="small" />
      </div>

      <!-- PrimeNG Tags -->
      <div class="pg-demo__row">
        <p-tag value="Active"   severity="success" />
        <p-tag value="Pending"  severity="warn" />
        <p-tag value="Rejected" severity="danger" />
        <p-tag value="Draft"    severity="secondary" />
      </div>

      <!-- Fix status indicator -->
      <div class="pg-demo__status" [ngClass]="fixed ? 'status--ok' : 'status--broken'">
        <span *ngIf="!fixed">
          ⚠ Styles not yet adopted — PrimeNG components are structurally broken above.
        </span>
        <span *ngIf="fixed">
          ✓ Shadow root adopted {{ adoptedCount }} PrimeNG stylesheet(s) from &lt;head&gt;.
          Components now render correctly.
        </span>
      </div>

      <button class="fix-btn" (click)="applyFix()" [disabled]="fixed">
        {{ fixed ? 'Fix applied' : 'Apply fix (adoptedStyleSheets)' }}
      </button>

      <!-- PROBLEM 2 BANNER -->
      <div class="pg-demo__problem pg-demo__problem--warn">
        <span class="badge badge--amber">Problem 2</span>
        <strong>Token conflict</strong>
        Two <code>providePrimeNG()</code> calls both write <code>--p-*</code> to
        <code>:root</code>. Last writer wins. Fixed by wrapping WC tokens in
        <code>&#64;layer wc-primeng</code> — shell's unlayered rules always win.
      </div>

      <!-- Token proof: both sides read the same --p-primary-color -->
      <div class="pg-demo__token-proof">
        <span class="token-label">Shell token (<code>--p-primary-color</code>)</span>
        <span class="token-swatch shell-swatch"></span>
        <span class="token-label">WC token (same var, inherited)</span>
        <span class="token-swatch wc-swatch"></span>
      </div>

      <!-- PROBLEM 3 BANNER -->
      <div class="pg-demo__problem pg-demo__problem--info">
        <span class="badge badge--blue">Problem 3</span>
        <strong>Overlays escape the shadow root</strong>
        Tooltip DOM is appended to <code>document.body</code> — outside the shadow root.
        Hover the button to see it still works (uses <code>:root</code> tokens directly).
      </div>

      <div class="pg-demo__row">
        <p-button
          label="Hover me (tooltip)"
          severity="primary"
          size="small"
          pTooltip="I am rendered in document.body, not the shadow root"
          tooltipPosition="top" />
      </div>
    </div>
  `,
  styles: [`
    .pg-demo { display: flex; flex-direction: column; gap: 0.75rem; }

    .pg-demo__problem {
      display: flex; align-items: flex-start; gap: 0.5rem; flex-wrap: wrap;
      padding: 0.6rem 0.8rem; border-radius: 6px; font-size: 0.8rem;
      background: rgba(239,68,68,0.07); border-left: 3px solid #ef4444;
      line-height: 1.5;
    }
    .pg-demo__problem--warn { background: rgba(245,158,11,0.07); border-left-color: #f59e0b; }
    .pg-demo__problem--info { background: rgba(59,130,246,0.07); border-left-color: #3b82f6; }

    .badge {
      padding: 1px 7px; border-radius: 999px; font-size: 0.68rem;
      font-weight: 800; color: white; white-space: nowrap; flex-shrink: 0;
    }
    .badge--red   { background: #ef4444; }
    .badge--amber { background: #f59e0b; }
    .badge--blue  { background: #3b82f6; }

    .pg-demo__row {
      display: flex; gap: 0.4rem; flex-wrap: wrap; align-items: center;
      padding: 0.5rem 0;
    }

    .pg-demo__status {
      padding: 0.5rem 0.8rem; border-radius: 6px; font-size: 0.8rem; font-weight: 600;
    }
    .status--broken { background: rgba(239,68,68,0.1); color: #991b1b; }
    .status--ok     { background: rgba(34,197,94,0.1); color: #166534; }

    .fix-btn {
      align-self: flex-start; padding: 6px 16px; border: none; border-radius: 6px;
      background: #6366f1; color: white; cursor: pointer; font-size: 0.82rem;
      font-weight: 600;
    }
    .fix-btn:hover:not(:disabled) { background: #4f46e5; }
    .fix-btn:disabled { opacity: 0.5; cursor: not-allowed; }

    .pg-demo__token-proof {
      display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem;
      padding: 0.5rem 0.8rem; background: rgba(0,0,0,0.04); border-radius: 6px;
    }
    .token-label { color: inherit; }
    .token-swatch {
      width: 28px; height: 18px; border-radius: 4px; border: 1px solid rgba(0,0,0,0.15);
    }
    /* These swatches read from the inherited --p-primary-color token */
    .shell-swatch { background: var(--p-primary-color, #6366f1); }
    .wc-swatch    { background: var(--p-primary-color, #6366f1); }
  `]
})
export class PrimeNgDemoComponent implements AfterViewInit, OnDestroy {
  private el = inject(ElementRef);

  fixed         = false;
  adoptedCount  = 0;
  private observer?: MutationObserver;

  ngAfterViewInit(): void {
    // Don't auto-apply so the user can see the broken state first.
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  /**
   * Fix for Problem 1 — adopt all PrimeNG stylesheets from <head> into
   * the shadow root using the Constructable Stylesheets API.
   *
   * PrimeNG marks each <style> it injects with data-primeng-style-id.
   * We convert them to CSSStyleSheet objects and assign them to
   * shadowRoot.adoptedStyleSheets.  A MutationObserver keeps the list
   * in sync if PrimeNG lazily injects more sheets later (e.g. when a
   * new component type is first rendered).
   */
  applyFix(): void {
    const shadowRoot = this.el.nativeElement.getRootNode() as ShadowRoot;
    if (!shadowRoot?.adoptedStyleSheets) {
      console.warn('[PrimeNgDemo] adoptedStyleSheets not supported in this browser');
      return;
    }

    const syncSheets = () => {
      const sheets: CSSStyleSheet[] = [];
      for (const sheet of Array.from(document.styleSheets)) {
        const owner = sheet.ownerNode as Element | null;
        if (!owner) continue;
        const isPrimeNG =
          owner.hasAttribute('data-primeng-style-id') ||
          owner.hasAttribute('data-primevue-style-id') ||
          owner.getAttribute('type') === 'text/css' &&
          (owner.getAttribute('data-pc-name') != null);
        if (!isPrimeNG) continue;
        try {
          const cssText = Array.from(sheet.cssRules).map(r => r.cssText).join('\n');
          const constructed = new CSSStyleSheet();
          constructed.replaceSync(cssText);
          sheets.push(constructed);
        } catch {
          // Cross-origin or restricted sheet — skip
        }
      }
      shadowRoot.adoptedStyleSheets = sheets;
      this.adoptedCount = sheets.length;
    };

    syncSheets();
    this.fixed = true;

    // Keep in sync as PrimeNG injects more styles (e.g. for new component types)
    this.observer = new MutationObserver(syncSheets);
    this.observer.observe(document.head, { childList: true, subtree: false });
  }
}
