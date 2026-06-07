import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { LoanPipelineComponent } from '../components/loan-pipeline/loan-pipeline.component';
import { PipelineOverviewComponent } from '../components/pipeline-overview/pipeline-overview.component';
import { SummaryCardsComponent } from '../components/summary-cards/summary-cards.component';

// =============================================================================
// LOAN PIPELINE ENTRY — Module Federation Exposed Component
// This is the component exported via remoteEntry.js.
// The shell loads it with loadRemoteModule() and renders it inside router-outlet.
// =============================================================================
@Component({
  selector: 'app-loan-pipeline-entry',
  standalone: true,
  imports: [ButtonModule, LoanPipelineComponent, PipelineOverviewComponent, SummaryCardsComponent],
  templateUrl: './entry.component.html',
  styleUrl: './entry.component.scss'
})
export class LoanPipelineEntryComponent {}
