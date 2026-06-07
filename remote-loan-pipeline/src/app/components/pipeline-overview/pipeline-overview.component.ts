import { Component, inject, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { LoanDataService } from '../../services/loan-data.service';

@Component({
  selector: 'app-pipeline-overview',
  standalone: true,
  imports: [DecimalPipe, ButtonModule, ChartModule, TagModule, DividerModule],
  templateUrl: './pipeline-overview.component.html',
  styleUrl: './pipeline-overview.component.scss'
})
export class PipelineOverviewComponent implements OnInit {
  protected svc = inject(LoanDataService);
  protected summary = this.svc.summary;
  protected sources = this.svc.loanSources;

  chartData: any;
  chartOptions: any;

  ngOnInit(): void {
    this.initChart();
  }

  private initChart(): void {
    const sources = this.sources();

    this.chartData = {
      labels: sources.map(s => s.label),
      datasets: [
        {
          data: sources.map(s => s.count),
          backgroundColor: sources.map(s => s.color),
          borderColor: sources.map(s => s.color),
          borderWidth: 0,
          hoverOffset: 4
        }
      ]
    };

    this.chartOptions = {
      cutout: '68%',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx: any) => {
              const pct = Math.round((ctx.raw / this.summary().totalLoans) * 100);
              return `${ctx.raw.toLocaleString()} (${pct}%)`;
            }
          }
        }
      },
      animation: { duration: 600 }
    };
  }

  formatUpb = (v: number) => this.svc.formatUpb(v);
}
