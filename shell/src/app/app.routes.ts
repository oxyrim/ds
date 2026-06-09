import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/module-federation';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'loan-pipeline',
    pathMatch: 'full'
  },
  {
    path: 'loan-pipeline',
    loadComponent: () =>
      loadRemoteModule({
        type: 'module',
        remoteEntry: 'http://localhost:4201/remoteEntry.js',
        exposedModule: './Component'
      }).then(m => m.LoanPipelineEntryComponent)
        .catch((err) => {
          console.error('[Shell] Failed to load remote loan-pipeline:', err);
          return import('./components/remote-fallback/remote-fallback.component')
            .then(m => m.RemoteFallbackComponent);
        })
  },
  {
    path: 'commitment-pipeline',
    loadComponent: () =>
      import('./components/placeholder/placeholder.component')
        .then(m => m.PlaceholderComponent),
    data: { title: 'Commitment Pipeline' }
  },
  {
    path: 'pricing-results',
    loadComponent: () =>
      import('./components/placeholder/placeholder.component')
        .then(m => m.PlaceholderComponent),
    data: { title: 'Pricing Results' }
  },
  {
    path: 'reports',
    loadComponent: () =>
      import('./components/placeholder/placeholder.component')
        .then(m => m.PlaceholderComponent),
    data: { title: 'Reports & Analytics' }
  },
  {
    path: 'users',
    loadComponent: () =>
      import('./components/placeholder/placeholder.component')
        .then(m => m.PlaceholderComponent),
    data: { title: 'Users' }
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./components/placeholder/placeholder.component')
        .then(m => m.PlaceholderComponent),
    data: { title: 'Settings' }
  },
  {
    path: 'wc-demo',
    loadComponent: () =>
      import('./pages/wc-demo/wc-demo-page.component')
        .then(m => m.WcDemoPageComponent)
  },
  {
    path: 'wc-report',
    loadComponent: () =>
      import('./pages/wc-report/wc-report-page.component')
        .then(m => m.WcReportPageComponent)
  },
  {
    path: '**',
    redirectTo: 'loan-pipeline'
  }
];
