import {
  AfterViewInit, Component, computed, ElementRef, inject, OnDestroy,
  OnInit, signal, ViewEncapsulation
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ShipmentsService } from '../../shipments.service';
import { adoptPrimeNgStyles } from '../../shadow-style-adopter';

/** Detail route — /shipments/:id, reached from the list's "View" button. */
@Component({
  selector: 'app-shipment-detail',
  standalone: true,
  imports: [CurrencyPipe, ButtonModule, CardModule, TagModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <p-button
      label="Back to shipments"
      icon="pi pi-arrow-left"
      size="small"
      [text]="true"
      (onClick)="back()" />

    @if (shipment(); as s) {
      <p-card>
        <div class="head">
          <div>
            <h3 class="id">{{ s.id }}</h3>
            <p class="customer">{{ s.customer }}</p>
          </div>
          <p-tag [value]="s.status" [severity]="svc.severityOf(s.status)" />
        </div>

        <dl class="grid">
          <div><dt>Amount</dt><dd>{{ s.amount | currency }}</dd></div>
          <div><dt>Origin</dt><dd>{{ s.origin }}</dd></div>
          <div><dt>Destination</dt><dd>{{ s.destination }}</dd></div>
          <div><dt>ETA</dt><dd>{{ s.eta }}</dd></div>
        </dl>

        <p-button
          label="Notify shell about this shipment"
          icon="pi pi-send"
          size="small"
          (onClick)="svc.emit('view-shipment', s.id)" />
      </p-card>
    } @else {
      <p class="missing">Shipment <strong>{{ id() }}</strong> not found.</p>
    }
  `,
  styles: [`
    :host { display: block; color: inherit; }
    .head { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; margin-bottom: 1rem; }
    .id { margin: 0; font-size: 1.25rem; font-weight: 800; }
    .customer { margin: 0.15rem 0 0; opacity: 0.7; font-size: 0.85rem; }
    .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.75rem 1.5rem; margin: 0 0 1rem; }
    @media (max-width: 540px) { .grid { grid-template-columns: 1fr; } }
    dt { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.04em; opacity: 0.55; margin-bottom: 0.15rem; }
    dd { margin: 0; font-size: 0.98rem; font-weight: 600; }
    .missing { margin-top: 1rem; opacity: 0.8; }
  `]
})
export class ShipmentDetailComponent implements OnInit, AfterViewInit, OnDestroy {
  protected svc = inject(ShipmentsService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private el = inject(ElementRef);
  private observer?: MutationObserver;

  readonly id = signal('');
  readonly shipment = computed(() => this.svc.getById(this.id()));

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => this.id.set(params.get('id') ?? ''));
  }

  back(): void {
    this.router.navigate(['/shipments']);
  }

  ngAfterViewInit(): void {
    this.observer = adoptPrimeNgStyles(this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
