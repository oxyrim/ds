import { Routes } from '@angular/router';

// Standalone mode routes — when navigating directly to localhost:4201
export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./remote-entry/entry.component').then(m => m.LoanPipelineEntryComponent)
  }
];
