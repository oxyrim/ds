import {
  Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal, computed
} from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { loadRemoteModule } from '@angular-architects/module-federation';
import { ThemeService } from '../../services/theme.service';

// =============================================================================
// MF + WEB COMPONENT HOST PAGE (shell, Angular 21)
//
// Loads the Angular 20 remote over Module Federation, calls the exposed
// registerMfWcElement() to define <mf-wc-remote>, then renders that custom
// element. The element is a real Web Component (Shadow DOM), so:
//   - the shell's Angular 21 and the remote's Angular 20 never share a runtime
//   - the shell passes data in via HTML attributes ([attr.theme], [title-text])
//   - the remote talks back via the (mfAction) CustomEvent
// =============================================================================
interface LogEntry { time: string; text: string; }

@Component({
  selector: 'app-mf-wc-page',
  standalone: true,
  imports: [NgIf, NgFor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="page">
      <header class="page__header">
        <h1 class="page__title">MF × Web Component Remote</h1>
        <p class="page__meta">
          Angular 20 remote · loaded over Module Federation · isolated in Shadow DOM
        </p>
      </header>

      <div *ngIf="status() === 'loading'" class="state state--loading">
        Loading remote from <code>http://localhost:4204/remoteEntry.js</code>…
      </div>

      <div *ngIf="status() === 'error'" class="state state--error">
        <strong>Could not load the remote.</strong>
        Start it with <code>cd remote-mf-wc &amp;&amp; npm start</code> (port 4204), then reload.
      </div>

      <ng-container *ngIf="status() === 'ready'">
        <mf-wc-remote
          [attr.theme]="theme()"
          title-text="Logistics Remote (in shell)"
          (mfAction)="onAction($event)">
        </mf-wc-remote>

        <section class="events">
          <h2 class="events__title">Events received from the remote ({{ log().length }})</h2>
          <p *ngIf="!log().length" class="events__empty">
            Interact with the remote above — its <code>mfAction</code> CustomEvents land here.
          </p>
          <ul class="events__list">
            <li *ngFor="let e of log()"><span class="events__time">{{ e.time }}</span>{{ e.text }}</li>
          </ul>
        </section>
      </ng-container>
    </div>
  `,
  styles: [`
    .page { padding: 1.5rem; max-width: 920px; }
    .page__header { margin-bottom: 1.25rem; }
    .page__title { margin: 0 0 0.3rem; font-size: 1.4rem; font-weight: 800; color: var(--ds-text-primary); }
    .page__meta  { margin: 0; font-size: 0.85rem; color: var(--ds-text-secondary); }

    .state { padding: 1rem; border-radius: 8px; font-size: 0.88rem; }
    .state--loading { background: var(--ds-color-info-bg); color: var(--ds-color-info-text); }
    .state--error   { background: var(--ds-color-danger-bg); color: var(--ds-color-danger-text); }

    .events { margin-top: 1.25rem; }
    .events__title { font-size: 0.95rem; font-weight: 700; color: var(--ds-text-primary); margin: 0 0 0.5rem; }
    .events__empty { font-size: 0.85rem; color: var(--ds-text-tertiary); }
    .events__list { list-style: none; margin: 0; padding: 0; font-family: var(--ds-font-family-mono); font-size: 0.8rem; }
    .events__list li { padding: 0.35rem 0.6rem; border-bottom: 1px solid var(--ds-border-color); color: var(--ds-text-secondary); }
    .events__time { color: var(--ds-text-tertiary); margin-right: 0.6rem; }

    code { background: rgba(0,0,0,0.07); padding: 1px 5px; border-radius: 4px; font-size: 0.85em; }
  `]
})
export class MfWcPageComponent {
  private theme$ = inject(ThemeService);

  readonly status = signal<'loading' | 'ready' | 'error'>('loading');
  readonly log = signal<LogEntry[]>([]);
  readonly theme = computed(() => this.theme$.theme());

  constructor() {
    loadRemoteModule({
      type: 'module',
      remoteEntry: 'http://localhost:4204/remoteEntry.js',
      exposedModule: './web-component'
    })
      .then(m => m.registerMfWcElement())
      .then(() => this.status.set('ready'))
      .catch((err: unknown) => {
        console.error('[Shell] Failed to load mf-wc remote:', err);
        this.status.set('error');
      });
  }

  onAction(event: Event): void {
    const detail = (event as CustomEvent<{ type: string; payload: unknown }>).detail;
    const entry: LogEntry = {
      time: new Date().toLocaleTimeString(),
      text: `${detail.type} → ${JSON.stringify(detail.payload)}`
    };
    this.log.update(list => [entry, ...list].slice(0, 30));
  }
}
