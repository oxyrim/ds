import { Component, inject, computed, ViewChild } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { SelectModule } from 'primeng/select';
import { SelectButtonModule } from 'primeng/selectbutton';
import { MenuModule } from 'primeng/menu';
import { Menu } from 'primeng/menu';
import { MenuItem } from 'primeng/api';
import { LoanDataService } from '../../services/loan-data.service';
import { Loan } from '../../models/loan.model';

@Component({
  selector: 'app-loan-pipeline',
  standalone: true,
  imports: [
    DecimalPipe, FormsModule,
    ButtonModule, TableModule, PaginatorModule, InputTextModule, IconFieldModule, InputIconModule,
    TagModule, TooltipModule, SelectModule, SelectButtonModule, MenuModule
  ],
  templateUrl: './loan-pipeline.component.html',
  styleUrl: './loan-pipeline.component.scss'
})
export class LoanPipelineComponent {
  @ViewChild('rowMenu') rowMenu!: Menu;

  protected svc = inject(LoanDataService);
  protected Math = Math;

  protected searchValue = '';

  protected identifierOptions = [
    { label: 'Case File ID', value: 'case' },
    { label: 'Seller Loan ID', value: 'seller' }
  ];
  protected identifierType: 'case' | 'seller' = 'case';

  protected dateRangeOptions = [
    { label: 'Last 7 Days',  value: '7d'  },
    { label: 'Last 30 Days', value: '30d' },
    { label: 'Last 90 Days', value: '90d' },
    { label: 'This Year',    value: 'ytd' }
  ];
  protected selectedDateRange = '7d';

  protected loans        = this.svc.pagedLoans;
  protected totalRecords = this.svc.totalRecords;
  protected currentPage  = this.svc.currentPage;
  protected pageSize     = this.svc.pageSize;

  protected selectedLoans: Loan[] = [];

  protected rowMenuItems: MenuItem[] = [
    { label: 'View Details',         icon: 'pi pi-eye'     },
    { label: 'Refresh Price',        icon: 'pi pi-refresh' },
    { label: 'Mark as Ineligible',   icon: 'pi pi-ban'     },
    { separator: true },
    { label: 'Remove from Pipeline', icon: 'pi pi-trash',  styleClass: 'danger-item' }
  ];

  protected first        = computed(() => this.currentPage() * this.pageSize());
  protected showingStart = computed(() => this.currentPage() * this.pageSize() + 1);
  protected showingEnd   = computed(() => Math.min((this.currentPage() + 1) * this.pageSize(), this.totalRecords()));

  get selectionCount() { return this.selectedLoans.length; }
  get selectionUpb()   { return this.selectedLoans.reduce((s, l) => s + l.upb, 0); }

  onSearch(value: string): void { this.svc.setSearch(value); }

  onPageChange(event: any): void {
    this.svc.setPage(event.page);
    this.svc.pageSize.set(event.rows);
  }

  openRowMenu(event: Event): void { this.rowMenu.toggle(event); }

  clearSelection(): void { this.selectedLoans = []; }
  refreshPricing(): void { /* mock */ }
  proposeCommitment(): void { /* mock */ }

  getStatusSeverity(status: string): 'success' | 'warn' | 'danger' | 'secondary' | 'info' {
    const map: Record<string, 'success' | 'warn' | 'danger' | 'secondary' | 'info'> = {
      'Ready for Pricing': 'success',
      'Missing Data':      'warn',
      'Ineligible':        'danger',
      'Priced':            'info',
      'Committed':         'secondary'
    };
    return map[status] ?? 'secondary';
  }

  getLlpaClass(value: number | null): string {
    if (value == null) return '';
    return value < 0 ? 'price--negative' : 'price--positive';
  }

  formatUpb   = (v: number)       => this.svc.formatUpb(v);
  formatPrice = (v: number | null) => this.svc.formatPrice(v);
  formatDate  = (d: Date)          => this.svc.formatDate(d);
}
