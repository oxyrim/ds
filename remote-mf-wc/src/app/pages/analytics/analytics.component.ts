import {
  AfterViewInit, Component, computed, ElementRef, inject, OnDestroy, ViewEncapsulation
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ShipmentStatus } from '../../models';
import { ShipmentsService } from '../../shipments.service';
import { adoptPrimeNgStyles } from '../../shadow-style-adopter';

interface StatusRow { status: ShipmentStatus; count: number; pct: number; }

/** Analytics route — /analytics. Aggregates the shared shipment data. */
@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CurrencyPipe, CardModule, TagModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <div class="cards">
      <p-card>
        <div class="stat">
          <span class="stat__label">Total value</span>
          <span class="stat__value">{{ totalValue() | currency }}</span>
        </div>
      </p-card>
      <p-card>
        <div class="stat">
          <span class="stat__label">Avg. shipment</span>
          <span class="stat__value">{{ avgValue() | currency }}</span>
        </div>
      </p-card>
      <p-card>
        <div class="stat">
          <span class="stat__label">Events emitted</span>
          <span class="stat__value">{{ svc.eventCount() }}</span>
        </div>
      </p-card>
    </div>

    <h3 class="title">Shipments by status</h3>
    <div class="bars">
      @for (row of statusRows(); track row.status) {
        <div class="bar-row">
          <p-tag [value]="row.status" [severity]="svc.severityOf(row.status)" />
          <div class="bar"><div class="bar__fill" [style.width.%]="row.pct"></div></div>
          <span class="bar__count">{{ row.count }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; color: inherit; }
    .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; margin-bottom: 1.25rem; }
    @media (max-width: 640px) { .cards { grid-template-columns: 1fr; } }
    .stat { display: flex; flex-direction: column; gap: 0.25rem; }
    .stat__label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.04em; opacity: 0.6; }
    .stat__value { font-size: 1.4rem; font-weight: 800; }

    .title { font-size: 0.95rem; font-weight: 700; margin: 0 0 0.6rem; }
    .bars { display: flex; flex-direction: column; gap: 0.5rem; }
    .bar-row { display: grid; grid-template-columns: 90px 1fr 28px; align-items: center; gap: 0.6rem; }
    .bar { height: 14px; border-radius: 999px; background: color-mix(in srgb, currentColor 12%, transparent); overflow: hidden; }
    .bar__fill { height: 100%; border-radius: 999px; background: var(--p-primary-color, #10b981); }
    .bar__count { font-size: 0.82rem; font-weight: 700; text-align: right; }
  `]
})
export class AnalyticsComponent implements AfterViewInit, OnDestroy {
  protected svc = inject(ShipmentsService);
  private el = inject(ElementRef);
  private observer?: MutationObserver;

  totalValue(): number {
    return this.svc.shipments().reduce((sum, s) => sum + s.amount, 0);
  }

  avgValue(): number {
    const list = this.svc.shipments();
    return list.length ? this.totalValue() / list.length : 0;
  }

  readonly statusRows = computed<StatusRow[]>(() => {
    const list = this.svc.shipments();
    const statuses: ShipmentStatus[] = ['Delivered', 'In Transit', 'Delayed'];
    const max = list.length || 1;
    return statuses.map(status => {
      const count = list.filter(s => s.status === status).length;
      return { status, count, pct: Math.round((count / max) * 100) };
    });
  });

  ngAfterViewInit(): void {
    this.observer = adoptPrimeNgStyles(this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
