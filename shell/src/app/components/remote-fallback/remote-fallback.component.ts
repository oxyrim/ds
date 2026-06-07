import { Component } from '@angular/core';

@Component({
  selector: 'app-remote-fallback',
  standalone: true,
  template: `
    <div class="fallback-container">
      <div class="fallback-card ds-card">
        <div class="ds-card-body" style="text-align: center; padding: 60px 40px;">
          <i class="pi pi-exclamation-circle" style="font-size: 3rem; color: var(--ds-color-warning); display: block; margin-bottom: 16px;"></i>
          <h2 style="font-size: var(--ds-font-size-xl); font-weight: var(--ds-font-weight-semibold); color: var(--ds-text-primary); margin-bottom: 8px;">
            Remote Unavailable
          </h2>
          <p style="color: var(--ds-text-secondary); margin-bottom: 24px;">
            The Loan Pipeline microfrontend could not be loaded.<br>
            Make sure the remote app is running on <code>http://localhost:4201</code>
          </p>
          <div style="background: var(--ds-bg-surface-2); border: 1px solid var(--ds-border-color); border-radius: var(--ds-border-radius-md); padding: 12px 16px; display: inline-block; text-align: left; font-family: var(--ds-font-family-mono); font-size: 12px; color: var(--ds-text-secondary);">
            cd remote-loan-pipeline &amp;&amp; npm install &amp;&amp; npm start
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .fallback-container {
      padding: var(--ds-space-6);
      max-width: 600px;
      margin: 80px auto;
    }
  `]
})
export class RemoteFallbackComponent {}
