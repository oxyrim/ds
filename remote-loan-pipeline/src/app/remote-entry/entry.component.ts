import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { LoanPipelineComponent } from '../components/loan-pipeline/loan-pipeline.component';
import { PipelineOverviewComponent } from '../components/pipeline-overview/pipeline-overview.component';
import { SummaryCardsComponent } from '../components/summary-cards/summary-cards.component';
import { LegacyThemeService } from '../services/legacy-theme.service';

// =============================================================================
// LOAN PIPELINE ENTRY — Module Federation Exposed Component
// This is the component exported via remoteEntry.js.
// The shell loads it with loadRemoteModule() and renders it inside router-outlet.
//
// The host element carries data-theme-scope="legacy" so that the scoped CSS
// injected by LegacyThemeService overrides --p-* variables only inside this
// MFE, leaving the shell's own PrimeNG theme untouched.
// =============================================================================
@Component({
  selector: 'app-loan-pipeline-entry',
  standalone: true,
  host: { 'data-theme-scope': 'legacy' },
  imports: [ButtonModule, LoanPipelineComponent, PipelineOverviewComponent, SummaryCardsComponent],
  templateUrl: './entry.component.html',
  styleUrl: './entry.component.scss'
})
export class LoanPipelineEntryComponent implements OnInit, OnDestroy {
  private legacyTheme = inject(LegacyThemeService);

  ngOnInit():    void { this.legacyTheme.inject(); }
  ngOnDestroy(): void { this.legacyTheme.remove(); }
}
