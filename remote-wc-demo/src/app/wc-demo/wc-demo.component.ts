import {
  Component, Input, Output, EventEmitter,
  OnChanges, SimpleChanges, ViewEncapsulation
} from '@angular/core';
import { DefaultCounterComponent } from './components/default-counter/default-counter.component';
import { OnPushCounterComponent } from './components/onpush-counter/onpush-counter.component';
import { PrimeNgDemoComponent } from './components/primeng-demo/primeng-demo.component';

/**
 * Root component registered as <wc-change-detection-demo>.
 *
 * ViewEncapsulation.ShadowDom creates a real Shadow DOM boundary:
 *   - Shell CSS cannot penetrate in (no bleed IN)
 *   - This component's styles cannot leak out (no bleed OUT)
 *
 * Communication contract:
 *   Shell → WC : HTML attributes  [theme] [title-text]
 *   WC → Shell : CustomEvent       count-changed  { detail: { source, count } }
 */
@Component({
  selector: 'wc-demo-root',
  standalone: true,
  imports: [DefaultCounterComponent, OnPushCounterComponent, PrimeNgDemoComponent],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <div class="wc-root" [attr.data-theme]="theme">
      <header class="wc-header">
        <h2 class="wc-title">{{ titleText }}</h2>
        <span class="wc-badge">Angular {{ angularVersion }} · Web Component</span>
      </header>

      <div class="wc-grid">
        <!-- Default Change Detection Panel -->
        <section class="panel panel--default">
          <h3 class="panel__title">
            <span class="panel__dot panel__dot--green"></span>
            Default Change Detection
          </h3>
          <p class="panel__desc">
            Zone.js intercepts <code>setInterval</code> and triggers Angular's
            change detector on every tick. The counter auto-advances every second
            with zero manual intervention.
          </p>
          <app-default-counter [resetSignal]="resetSignal" (countChange)="onCountChange('default', $event)" />
          <p class="panel__note">
            ✓ Zone fires → CD runs → view updated automatically.
          </p>
        </section>

        <!-- OnPush Change Detection Panel -->
        <section class="panel panel--onpush">
          <h3 class="panel__title">
            <span class="panel__dot panel__dot--amber"></span>
            OnPush Change Detection
          </h3>
          <p class="panel__desc">
            CD only runs when: an <code>&#64;Input()</code> ref changes, an
            <code>async</code> pipe emits, or <code>markForCheck()</code>
            is called explicitly.
          </p>
          <app-onpush-counter [resetSignal]="resetSignal" (countChange)="onCountChange('onpush', $event)" />
          <p class="panel__note">
            ✓ Demonstrates three OnPush update triggers side by side.
          </p>
        </section>
      </div>

      <!-- PrimeNG in Shadow DOM — problem/fix demo -->
      <section class="panel panel--primeng">
        <h3 class="panel__title">
          <span class="panel__dot panel__dot--violet"></span>
          PrimeNG inside Shadow DOM
        </h3>
        <p class="panel__desc">
          Demonstrates the three issues that arise when using PrimeNG
          components inside a Shadow DOM web component, and how to fix them.
        </p>
        <app-primeng-demo />
      </section>

      <footer class="wc-footer">
        <p>Events emitted to shell: <strong>{{ eventCount }}</strong></p>
        <button class="btn-reset" (click)="resetAll()">Reset All</button>
      </footer>
    </div>
  `,
  styles: [`
    /* === Shadow DOM styles — fully isolated, cannot bleed out === */
    :host { display: block; font-family: system-ui, sans-serif; }

    .wc-root {
      padding: 1.5rem;
      background: #ffffff;
      border: 2px solid #6366f1;
      border-radius: 12px;
      color: #1e293b;
    }
    .wc-root[data-theme="dark"] {
      background: #1e293b;
      color: #f1f5f9;
      border-color: #818cf8;
    }

    .wc-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.25rem;
      flex-wrap: wrap;
    }
    .wc-title { margin: 0; font-size: 1.25rem; font-weight: 700; }
    .wc-badge {
      font-size: 0.75rem;
      padding: 2px 10px;
      background: #6366f1;
      color: #fff;
      border-radius: 999px;
      font-weight: 600;
    }

    .wc-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    @media (max-width: 700px) { .wc-grid { grid-template-columns: 1fr; } }

    .panel {
      border-radius: 8px;
      padding: 1rem;
      border: 1px solid currentColor;
    }
    .panel--default  { border-color: #22c55e; background: #f0fdf4; }
    .panel--onpush   { border-color: #f59e0b; background: #fffbeb; }
    .panel--primeng  { border-color: #8b5cf6; background: #faf5ff; margin-top: 1rem; }
    .wc-root[data-theme="dark"] .panel--default { background: #14291b; }
    .wc-root[data-theme="dark"] .panel--onpush  { background: #29200a; }
    .wc-root[data-theme="dark"] .panel--primeng { background: #1e1030; }

    .panel__title {
      display: flex; align-items: center; gap: 0.5rem;
      margin: 0 0 0.5rem; font-size: 1rem; font-weight: 700;
    }
    .panel__dot {
      width: 10px; height: 10px; border-radius: 50%; display: inline-block;
    }
    .panel__dot--green  { background: #22c55e; }
    .panel__dot--amber  { background: #f59e0b; }
    .panel__dot--violet { background: #8b5cf6; }

    .panel__desc { font-size: 0.83rem; color: inherit; opacity: 0.8; margin: 0 0 0.75rem; }
    .panel__note { font-size: 0.78rem; margin: 0.75rem 0 0; opacity: 0.7; }

    code {
      background: rgba(0,0,0,0.07);
      padding: 1px 5px;
      border-radius: 4px;
      font-size: 0.85em;
    }
    .wc-root[data-theme="dark"] code { background: rgba(255,255,255,0.12); }

    .wc-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 1rem;
      font-size: 0.85rem;
      opacity: 0.8;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .wc-footer p { margin: 0; }
    .btn-reset {
      padding: 4px 14px;
      background: #6366f1;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.8rem;
    }
    .btn-reset:hover { background: #4f46e5; }
  `]
})
export class WcDemoComponent implements OnChanges {
  // ----- Inputs (mapped from HTML attributes by @angular/elements) -----------
  @Input() theme: string = 'light';
  @Input('title-text') titleText: string = 'Change Detection Demo';

  // ----- Output (dispatched as a CustomEvent on the host element) -----------
  @Output() countChanged = new EventEmitter<{ source: string; count: number }>();

  readonly angularVersion = '19';
  eventCount = 0;

  resetSignal = 0;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['theme']) {
      console.log('[WC] theme input changed →', this.theme);
    }
  }

  onCountChange(source: string, count: number): void {
    this.eventCount++;
    // Emit as CustomEvent — shell can listen with addEventListener('countChanged', ...)
    this.countChanged.emit({ source, count });
  }

  resetAll(): void {
    this.resetSignal++;
    this.eventCount = 0;
  }

}
