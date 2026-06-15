import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/module-federation';
import { startsWith } from './route-matchers';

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
    // startsWith (not a fixed path) so the web component keeps ownership of all
    // /mf-wc/** sub-routes — its internal router writes them into the URL while
    // this wrapper stays mounted.
    matcher: startsWith('mf-wc'),
    loadComponent: () =>
      import('./pages/mf-wc/mf-wc-page.component')
        .then(m => m.MfWcPageComponent)
  },
  {
    path: '**',
    redirectTo: 'loan-pipeline'
  }
];
