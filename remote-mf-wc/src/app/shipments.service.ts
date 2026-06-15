import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { Severity, Shipment, ShipmentStatus } from './models';

/**
 * Shared state for the web component's internal routes.
 *
 * App-singleton (one createApplication injector), so the list, detail and
 * analytics routes all read the same data, and every route can raise an action
 * that the root component forwards to the shell as an `mfAction` CustomEvent.
 */
@Injectable({ providedIn: 'root' })
export class ShipmentsService {
  private readonly _shipments = signal<Shipment[]>([
    { id: 'SHP-4821', customer: 'Northwind Traders',  amount: 12400, status: 'Delivered',  origin: 'Hamburg',   destination: 'Chicago',  eta: '2026-06-12' },
    { id: 'SHP-4822', customer: 'Globex Corp',         amount: 8650,  status: 'In Transit', origin: 'Shanghai',  destination: 'Rotterdam', eta: '2026-06-18' },
    { id: 'SHP-4823', customer: 'Initech',             amount: 21900, status: 'Delayed',    origin: 'Newark',    destination: 'Dublin',   eta: '2026-06-21' },
    { id: 'SHP-4824', customer: 'Soylent Industries',  amount: 5400,  status: 'In Transit', origin: 'Long Beach', destination: 'Osaka',   eta: '2026-06-16' }
  ]);

  /** Read-only view of the shipments for templates. */
  readonly shipments = this._shipments.asReadonly();

  /** Number of mfAction events raised so far (shown on the analytics route). */
  readonly eventCount = signal(0);

  /** Root component subscribes and re-emits these as the `mfAction` CustomEvent. */
  readonly actions = new Subject<{ type: string; payload: unknown }>();

  getById(id: string): Shipment | undefined {
    return this._shipments().find(s => s.id === id);
  }

  refresh(): void {
    this._shipments.update(list =>
      list.map(s => ({ ...s, amount: Math.round(s.amount * (0.9 + Math.random() * 0.2)) }))
    );
    this.emit('refresh', this._shipments().length);
  }

  emit(type: string, payload: unknown): void {
    this.eventCount.update(n => n + 1);
    this.actions.next({ type, payload });
  }

  severityOf(status: ShipmentStatus): Severity {
    switch (status) {
      case 'Delivered':  return 'success';
      case 'In Transit': return 'info';
      case 'Delayed':    return 'warn';
    }
  }
}
