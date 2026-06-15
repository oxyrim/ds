import { Routes } from '@angular/router';
import { ShipmentsListComponent } from './pages/shipments-list/shipments-list.component';
import { ShipmentDetailComponent } from './pages/shipment-detail/shipment-detail.component';
import { AnalyticsComponent } from './pages/analytics/analytics.component';

// Internal routes for the web component. Components are referenced eagerly
// (not loadComponent) to avoid lazy-chunk publicPath issues across the Module
// Federation boundary — the whole remote is already one federated unit.
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'shipments' },
  { path: 'shipments', component: ShipmentsListComponent },
  { path: 'shipments/:id', component: ShipmentDetailComponent },
  { path: 'analytics', component: AnalyticsComponent },
  { path: '**', redirectTo: 'shipments' }
];
