import {
  Component, OnInit, OnDestroy, ElementRef, ViewChild,
  AfterViewInit, ChangeDetectorRef, inject, CUSTOM_ELEMENTS_SCHEMA
} from '@angular/core';
import { DOCUMENT, NgFor, NgIf } from '@angular/common';

interface CountChangedDetail { source: string; count: number; }

@Component({
  selector: 'app-wc-demo-page',
  standalone: true,
  imports: [NgIf, NgFor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="wc-page">
      <header class="wc-page__header">
        <h2 class="wc-page__title">Web Component MFE — Angular 19</h2>
        <p class="wc-page__subtitle">
          Angular 19 custom element served from <code>localhost:4203</code>,
          embedded inside this Angular 21 shell. Shadow DOM isolates all styles.
        </p>
      </header>

      <!-- Shell → WC controls (via HTML attributes) -->
      <section class="control-bar">
        <span class="control-bar__label">Shell → WC (HTML attributes):</span>
        <button class="btn btn--theme" (click)="toggleTheme()">
          {{ dark ? '☀ Light' : '☾ Dark' }} Theme
        </button>
        <button class="btn btn--title" (click)="cycleTitle()">
          Change Title
        </button>
        <span class="control-bar__hint">
          Attribute changes propagate as Angular <code>@Input()</code> values
        </span>
      </section>

      <!-- Loading / error states -->
      <div *ngIf="loadError" class="wc-status wc-status--error">
        ⚠ Could not load WC bundle from <code>http://localhost:4203</code>.
        Run <code>ng serve --configuration wc</code> in <code>remote-wc-demo/</code>.
      </div>
      <div *ngIf="!loaded && !loadError" class="wc-status wc-status--loading">
        Loading Angular 19 Web Component…
      </div>

      <!-- The actual custom element — Angular doesn't know its internals -->
      <div #wcHost [class.hidden]="!loaded">
        <wc-change-detection-demo
          #wcEl
          [attr.theme]="dark ? 'dark' : 'light'"
          [attr.title-text]="currentTitle">
        </wc-change-detection-demo>
      </div>

      <!-- WC → Shell event log -->
      <section class="event-log">
        <h3 class="event-log__title">
          WC → Shell events
          <span class="event-log__badge">{{ events.length }}</span>
          <button class="event-log__clear" (click)="clearLog()">Clear</button>
        </h3>
        <div class="event-log__body">
          <div *ngFor="let e of events" class="event-log__entry">
            <span class="event-log__time">{{ e.time }}</span>
            <span class="event-log__source event-log__source--{{ e.source }}">{{ e.source }}</span>
            count: <strong>{{ e.count }}</strong>
          </div>
          <div *ngIf="events.length === 0" class="event-log__empty">
            No events yet — interact with the web component above.
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .wc-page { padding: 1.5rem; max-width: 960px; }

    .wc-page__header { margin-bottom: 1.25rem; }
    .wc-page__title  { margin: 0 0 0.35rem; font-size: 1.3rem; font-weight: 700; }
    .wc-page__subtitle { margin: 0; font-size: 0.88rem; color: #64748b; }

    .control-bar {
      display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;
      padding: 0.75rem 1rem; background: #f1f5f9; border-radius: 8px;
      margin-bottom: 1rem; font-size: 0.85rem;
    }
    .control-bar__label { font-weight: 600; color: #475569; }
    .control-bar__hint  { font-size: 0.78rem; color: #94a3b8; margin-left: auto; }

    .btn {
      padding: 6px 14px; border: none; border-radius: 6px; cursor: pointer;
      font-size: 0.82rem; font-weight: 600; color: white;
    }
    .btn--theme { background: #6366f1; }
    .btn--theme:hover { background: #4f46e5; }
    .btn--title { background: #0ea5e9; }
    .btn--title:hover { background: #0284c7; }

    .wc-status {
      padding: 0.85rem 1rem; border-radius: 8px; font-size: 0.85rem;
      margin-bottom: 1rem;
    }
    .wc-status--loading { background: #fef9c3; color: #854d0e; border: 1px solid #fde047; }
    .wc-status--error   { background: #fef2f2; color: #991b1b; border: 1px solid #fca5a5; }
    .hidden { display: none; }

    .event-log {
      margin-top: 1.25rem;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      overflow: hidden;
    }
    .event-log__title {
      display: flex; align-items: center; gap: 0.5rem;
      padding: 0.6rem 1rem; margin: 0;
      background: #f8fafc; border-bottom: 1px solid #e2e8f0;
      font-size: 0.9rem; font-weight: 700;
    }
    .event-log__badge {
      background: #6366f1; color: white; font-size: 0.72rem;
      padding: 1px 7px; border-radius: 999px; font-weight: 700;
    }
    .event-log__clear {
      margin-left: auto; padding: 2px 10px; font-size: 0.75rem;
      background: #e2e8f0; border: none; border-radius: 5px; cursor: pointer;
    }
    .event-log__clear:hover { background: #cbd5e1; }
    .event-log__body {
      max-height: 180px; overflow-y: auto;
      padding: 0.5rem 1rem; background: #1e293b;
      font-size: 0.8rem; font-family: monospace; color: #94a3b8;
    }
    .event-log__entry { padding: 2px 0; display: flex; gap: 0.6rem; align-items: center; }
    .event-log__time  { color: #64748b; font-size: 0.72rem; }
    .event-log__source {
      padding: 1px 6px; border-radius: 999px; font-size: 0.7rem; font-weight: 700; color: white;
    }
    .event-log__source--default { background: #22c55e; }
    .event-log__source--onpush  { background: #f59e0b; }
    .event-log__empty { color: #475569; padding: 0.4rem 0; }
  `]
})
export class WcDemoPageComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('wcEl', { read: ElementRef }) wcEl?: ElementRef;

  private doc    = inject(DOCUMENT);
  private cdr    = inject(ChangeDetectorRef);

  dark          = false;
  loaded        = false;
  loadError     = false;
  currentTitle  = 'Change Detection Demo (Angular 19 WC)';
  events: Array<{ time: string; source: string; count: number }> = [];

  private readonly titles = [
    'Change Detection Demo (Angular 19 WC)',
    'Default vs OnPush — Side by Side',
    'Angular Elements in Action',
    'Web Component MFE Showcase'
  ];
  private titleIndex = 0;
  private listener?: (e: Event) => void;

  ngOnInit(): void {
    this.loadWcBundle();
  }

  ngAfterViewInit(): void {
    // Attach event listener once the element is in the DOM
    this.attachEventListener();
  }

  ngOnDestroy(): void {
    if (this.wcEl && this.listener) {
      this.wcEl.nativeElement.removeEventListener('countChanged', this.listener);
    }
  }

  toggleTheme(): void {
    this.dark = !this.dark;
  }

  cycleTitle(): void {
    this.titleIndex = (this.titleIndex + 1) % this.titles.length;
    this.currentTitle = this.titles[this.titleIndex];
  }

  clearLog(): void {
    this.events = [];
  }

  private loadWcBundle(): void {
    const WC_URL = 'http://localhost:4203/main.js';
    const POLYFILLS_URL = 'http://localhost:4203/polyfills.js';

    if (this.doc.querySelector(`script[src="${WC_URL}"]`)) {
      this.onBundleLoaded();
      return;
    }

    const polyfills = this.doc.createElement('script');
    polyfills.src  = POLYFILLS_URL;
    polyfills.type = 'module';

    const main = this.doc.createElement('script');
    main.src   = WC_URL;
    main.type  = 'module';

    main.onload  = () => this.onBundleLoaded();
    main.onerror = () => {
      this.loadError = true;
      this.cdr.detectChanges();
    };

    this.doc.head.appendChild(polyfills);
    this.doc.head.appendChild(main);
  }

  private onBundleLoaded(): void {
    this.loaded = true;
    this.cdr.detectChanges();
    // Give the custom element one tick to upgrade then attach listener
    setTimeout(() => this.attachEventListener());
  }

  private attachEventListener(): void {
    if (!this.wcEl) return;
    this.listener = (e: Event) => {
      const detail = (e as CustomEvent<CountChangedDetail>).detail;
      this.events.unshift({
        time: new Date().toLocaleTimeString(),
        source: detail.source,
        count:  detail.count
      });
      if (this.events.length > 50) this.events.pop();
      this.cdr.detectChanges();
    };
    this.wcEl.nativeElement.addEventListener('countChanged', this.listener);
  }
}
