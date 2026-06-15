import { Injectable } from '@angular/core';

export interface NavItem {
  label: string;
  icon: string;
  route: string;
  badge?: number;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export interface Notification {
  id: number;
  message: string;
  time: string;
  read: boolean;
  type: 'info' | 'warning' | 'success';
}

@Injectable({ providedIn: 'root' })
export class MockDataService {
  readonly navSections: NavSection[] = [
    {
      title: 'Pipeline',
      items: [
        { label: 'Loan Pipeline',       icon: 'pi pi-list',         route: '/loan-pipeline' },
        { label: 'Commitment Pipeline', icon: 'pi pi-plus-circle',  route: '/commitment-pipeline' },
        { label: 'Pricing Results',     icon: 'pi pi-chart-bar',    route: '/pricing-results' }
      ]
    },
    {
      title: 'Reports',
      items: [
        { label: 'Reports & Analytics', icon: 'pi pi-chart-pie', route: '/reports' }
      ]
    },
    {
      title: 'Admin',
      items: [
        { label: 'Users',    icon: 'pi pi-users',          route: '/users' },
        { label: 'Settings', icon: 'pi pi-cog',            route: '/settings' }
      ]
    },
    {
      title: 'Demos',
      items: [
        { label: 'WC MFE (Ang 19)', icon: 'pi pi-box',            route: '/wc-demo' },
        { label: 'WC MFE Report',   icon: 'pi pi-file-edit',      route: '/wc-report' },
        { label: 'MF + WC (Ang 20)', icon: 'pi pi-sitemap',       route: '/mf-wc' }
      ]
    }
  ];

  readonly currentUser = {
    name: 'Jane Smith',
    initials: 'JS',
    email: 'jane.smith@unifiedplatform.com',
    role: 'Loan Officer'
  };

  readonly notifications: Notification[] = [
    { id: 1, message: 'Loan SL-78912345 is ready for pricing', time: '5m ago', read: false, type: 'success' },
    { id: 2, message: '12 loans have missing data — review required', time: '1h ago', read: false, type: 'warning' },
    { id: 3, message: 'Pricing refresh completed successfully', time: '2h ago', read: true, type: 'info' },
    { id: 4, message: 'Import batch of 45 loans completed', time: '3h ago', read: true, type: 'success' }
  ];

  getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }
}
