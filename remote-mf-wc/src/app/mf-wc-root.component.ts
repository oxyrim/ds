import {
  ApplicationRef, Component, EventEmitter, inject, Input, OnChanges, OnDestroy,
  Output, SimpleChanges, ViewEncapsulation
} from '@angular/core';
import { NavigationEnd, Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { ShipmentsService } from './shipments.service';

/**
 * Root component registered as <mf-wc-remote>.
 *
 * Delivery:   Module Federation (loaded from remoteEntry.js by the shell)
 * Isolation:  ViewEncapsulation.ShadowDom — a hard, two-way CSS boundary.
 * Routing:    hosts an internal Angular Router with a <router-outlet> and its
 *             own pages — Shipments, detail and Analytics. The router uses the
 *             real browser URL (base href '/mf-wc' when embedded), so internal
 *             navigation is reflected as /mf-wc/shipments, /mf-wc/analytics, …
 *             The shell's startsWith('mf-wc') matcher keeps this wrapper mounted
 *             for every such sub-route.
 *
 * Contract with the shell (unchanged by internal routing):
 *   Shell -> WC : HTML attributes   [theme] [title-text]
 *   WC -> Shell : CustomEvent        mfAction { detail: { type, payload } }
 */
@Component({
  selector: 'mf-wc-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <div class="mfwc" [attr.data-theme]="theme">
      <header class="mfwc__header">
        <div>
          <h2 class="mfwc__title">{{ titleText }}</h2>
          <p class="mfwc__sub">Loaded over Module Federation · routed inside Shadow DOM</p>
        </div>
        <span class="mfwc__badge">Angular {{ angularVersion }} · WC</span>
      </header>

      <nav class="mfwc__nav">
        <a routerLink="/shipments" routerLinkActive="is-active">Shipments</a>
        <a routerLink="/analytics" routerLinkActive="is-active">Analytics</a>
      </nav>

      <main class="mfwc__outlet">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    :host { display: block; font-family: system-ui, -apple-system, sans-serif; }

    .mfwc {
      padding: 1.25rem;
      border: 2px solid var(--p-primary-color, #10b981);
      border-radius: 12px;
      background: #ffffff;
      color: #0f172a;
    }
    .mfwc[data-theme="dark"] { background: #0f172a; color: #e2e8f0; }

    .mfwc__header {
      display: flex; align-items: flex-start; justify-content: space-between;
      gap: 1rem; flex-wrap: wrap; margin-bottom: 0.75rem;
    }
    .mfwc__title { margin: 0; font-size: 1.2rem; font-weight: 700; }
    .mfwc__sub   { margin: 0.15rem 0 0; font-size: 0.78rem; opacity: 0.65; }
    .mfwc__badge {
      font-size: 0.72rem; font-weight: 700; white-space: nowrap;
      padding: 3px 10px; border-radius: 999px;
      color: #fff; background: var(--p-primary-color, #10b981);
    }

    .mfwc__nav {
      display: flex; gap: 0.4rem; margin-bottom: 1rem;
      border-bottom: 1px solid color-mix(in srgb, currentColor 12%, transparent);
      padding-bottom: 0.5rem;
    }
    .mfwc__nav a {
      display: inline-flex; align-items: center; gap: 0.4rem;
      padding: 5px 12px; border-radius: 6px; cursor: pointer;
      font-size: 0.84rem; font-weight: 600; text-decoration: none;
      color: inherit; opacity: 0.7;
    }
    .mfwc__nav a:hover { opacity: 1; background: color-mix(in srgb, currentColor 8%, transparent); }
    .mfwc__nav a.is-active {
      opacity: 1; color: #fff;
      background: var(--p-primary-color, #10b981);
    }

    .mfwc__outlet { display: block; }
  `]
})
export class MfWcRootComponent implements OnChanges, OnDestroy {
  private shipments = inject(ShipmentsService);
  private router = inject(Router);
  private appRef = inject(ApplicationRef);

  /** Shell -> WC inputs (mapped from HTML attributes by @angular/elements). */
  @Input() theme: 'light' | 'dark' = 'light';
  @Input('title-text') titleText = 'Logistics Remote';

  /** WC -> Shell. @angular/elements dispatches this as a CustomEvent('mfAction'). */
  @Output() mfAction = new EventEmitter<{ type: string; payload: unknown }>();

  readonly angularVersion = '20';

  // Forward every action raised by the routed pages to the shell as one event.
  private readonly sub: Subscription = this.shipments.actions.subscribe(a => this.mfAction.emit(a));

  // Zoneless + @angular/elements: nothing re-runs change detection after an
  // internal route change, so the <router-outlet> would not repaint. Tick the
  // app on each completed navigation to flush the new page into the view.
  private readonly navSub: Subscription = this.router.events
    .pipe(filter(e => e instanceof NavigationEnd))
    .subscribe(() => this.appRef.tick());

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['theme']) {
      console.log('[mf-wc] theme ->', this.theme);
    }
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
    this.navSub.unsubscribe();
  }
}
