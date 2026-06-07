import { Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { CardModule } from 'primeng/card';
import { LoanDataService } from '../../services/loan-data.service';

@Component({
  selector: 'app-summary-cards',
  standalone: true,
  imports: [DecimalPipe, CardModule],
  templateUrl: './summary-cards.component.html',
  styleUrl: './summary-cards.component.scss'
})
export class SummaryCardsComponent {
  protected svc = inject(LoanDataService);
  protected summary = this.svc.summary;

  formatUpb = (v: number) => this.svc.formatUpb(v);
}
