export type ShipmentStatus = 'Delivered' | 'In Transit' | 'Delayed';
export type Severity = 'success' | 'info' | 'warn';

export interface Shipment {
  id: string;
  customer: string;
  amount: number;
  status: ShipmentStatus;
  origin: string;
  destination: string;
  eta: string;
}
