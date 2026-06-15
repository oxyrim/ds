import {
  AfterViewInit, Component, ElementRef, inject, OnDestroy, ViewEncapsulation
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ShipmentsService } from '../../shipments.service';
import { adoptPrimeNgStyles } from '../../shadow-style-adopter';

/** Default route — the shipments dashboard (cards + table). */
@Component({
  selector: 'app-shipments-list',
  standalone: true,
  imports: [CurrencyPipe, ButtonModule, CardModule, TableModule, TagModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <div class="cards">
      <p-card>
        <div class="stat">
          <span class="stat__label">Open shipments</span>
          <span class="stat__value">{{ svc.shipments().length }}</span>
        </div>
      </p-card>
      <p-card>
        <div class="stat">
          <span class="stat__label">Total value</span>
          <span class="stat__value">{{ totalValue() | currency }}</span>
        </div>
      </p-card>
    </div>

    <p-table [value]="svc.shipments()" styleClass="p-datatable-sm">
      <ng-template pTemplate="header">
        <tr>
          <th>Shipment</th>
          <th>Customer</th>
          <th>Amount</th>
          <th>Status</th>
          <th></th>
        </tr>
      </ng-template>
      <ng-template pTemplate="body" let-row>
        <tr>
          <td>{{ row.id }}</td>
          <td>{{ row.customer }}</td>
          <td>{{ row.amount | currency }}</td>
          <td><p-tag [value]="row.status" [severity]="svc.severityOf(row.status)" /></td>
          <td>
            <!-- Internal navigation to the detail route (in-memory, no URL change). -->
            <p-button label="View" size="small" [text]="true" (onClick)="view(row.id)" />
          </td>
        </tr>
      </ng-template>
    </p-table>

    <footer class="footer">
      <p-button label="Refresh" icon="pi pi-refresh" size="small" (onClick)="svc.refresh()" />
      <p-button
        label="Notify shell"
        icon="pi pi-send"
        size="small"
        severity="secondary"
        (onClick)="svc.emit('ping', 'hello from the Angular 20 web component')" />
    </footer>
  `,
  styles: [`
    :host { display: block; color: inherit; }
    .cards { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.75rem; margin-bottom: 1rem; }
    @media (max-width: 640px) { .cards { grid-template-columns: 1fr; } }
    .stat { display: flex; flex-direction: column; gap: 0.25rem; }
    .stat__label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.04em; opacity: 0.6; }
    .stat__value { font-size: 1.4rem; font-weight: 800; }
    .footer { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 1rem; }
  `]
})
export class ShipmentsListComponent implements AfterViewInit, OnDestroy {
  protected svc = inject(ShipmentsService);
  private router = inject(Router);
  private el = inject(ElementRef);
  private observer?: MutationObserver;

  totalValue(): number {
    return this.svc.shipments().reduce((sum, s) => sum + s.amount, 0);
  }

  view(id: string): void {
    this.router.navigate(['/shipments', id]);
  }

  ngAfterViewInit(): void {
    this.observer = adoptPrimeNgStyles(this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
