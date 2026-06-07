import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-placeholder',
  standalone: true,
  template: `
    <div class="placeholder-container">
      <div class="ds-card" style="max-width: 500px; margin: 60px auto;">
        <div class="ds-card-body" style="text-align: center; padding: 60px 40px;">
          <i class="pi pi-wrench" style="font-size: 3rem; color: var(--ds-text-tertiary); display: block; margin-bottom: 16px;"></i>
          <h2 style="font-size: var(--ds-font-size-xl); font-weight: var(--ds-font-weight-semibold); color: var(--ds-text-primary); margin-bottom: 8px;">
            {{ title() }}
          </h2>
          <p style="color: var(--ds-text-secondary);">
            This section is available as a separate microfrontend.<br>
            It will be wired up in a future iteration.
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .placeholder-container { padding: var(--ds-space-6); }
  `]
})
export class PlaceholderComponent {
  private route = inject(ActivatedRoute);
  title = toSignal(this.route.data.pipe(map(d => d['title'] ?? 'Coming Soon')), { initialValue: 'Coming Soon' });
}
