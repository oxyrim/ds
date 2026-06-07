import { Component, inject, signal, computed } from '@angular/core';
import { NgFor, NgIf, NgClass, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { MenuModule } from 'primeng/menu';
import { InputTextModule } from 'primeng/inputtext';
import { RadioButtonModule } from 'primeng/radiobutton';
import { LoanDataService } from '../../services/loan-data.service';
import { Loan } from '../../models/loan.model';

interface PageOption { label: string; value: number; }

@Component({
  selector: 'app-loan-pipeline',
  standalone: true,
  imports: [
    NgFor, NgIf, NgClass, DecimalPipe, FormsModule,
    ButtonModule, CheckboxModule, TooltipModule, TagModule, MenuModule,
    InputTextModule, RadioButtonModule
  ],
  templateUrl: './loan-pipeline.component.html',
  styleUrl: './loan-pipeline.component.scss'
})
export class LoanPipelineComponent {
  protected svc = inject(LoanDataService);
  protected Math = Math;

  protected searchValue = '';
  protected identifierType: 'case' | 'seller' = 'case';
  protected pageSizeOptions: PageOption[] = [
    { label: '25 / page', value: 25 },
    { label: '50 / page', value: 50 },
    { label: '100 / page', value: 100 }
  ];
  protected showPageSizes = false;

  protected loans = this.svc.pagedLoans;
  protected totalRecords = this.svc.totalRecords;
  protected currentPage = this.svc.currentPage;
  protected pageSize = this.svc.pageSize;
  protected selectedIds = this.svc.selectedIds;

  protected rowMenuItems = [
    { label: 'View Details', icon: 'pi pi-eye' },
    { label: 'Refresh Price', icon: 'pi pi-refresh' },
    { label: 'Mark as Ineligible', icon: 'pi pi-ban' },
    { label: 'separator', separator: true },
    { label: 'Remove from Pipeline', icon: 'pi pi-trash', styleClass: 'danger-item' }
  ];

  protected totalPages = computed(() => Math.ceil(this.totalRecords() / this.pageSize()));

  protected pageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const pages: (number | '...')[] = [1];
    if (current > 3) pages.push('...');
    for (let i = Math.max(2, current); i <= Math.min(total - 1, current + 2); i++) {
      pages.push(i);
    }
    if (current < total - 3) pages.push('...');
    pages.push(total);
    return pages;
  });

  protected allPageSelected = computed(() => {
    const loans = this.loans();
    return loans.length > 0 && loans.every(l => this.selectedIds().has(l.id));
  });

  onSearch(value: string): void {
    this.searchValue = value;
    this.svc.setSearch(value);
  }

  onSelectAll(checked: boolean): void {
    this.svc.selectAll(checked);
  }

  onSelectRow(id: string): void {
    this.svc.toggleSelection(id);
  }

  goToPage(page: number | '...'): void {
    if (page === '...') return;
    this.svc.setPage(page - 1);
  }

  prevPage(): void {
    if (this.currentPage() > 0) this.svc.setPage(this.currentPage() - 1);
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) this.svc.setPage(this.currentPage() + 1);
  }

  setPageSize(size: number): void {
    this.svc.pageSize.set(size);
    this.svc.setPage(0);
    this.showPageSizes = false;
  }

  clearSelection(): void { this.svc.selectAll(false); }

  refreshPricing(): void { /* mock action */ }

  proposeCommitment(): void { /* mock action */ }

  getStatusClass(status: string): string {
    if (status === 'Ready for Pricing') return 'status--ready';
    if (status === 'Missing Data') return 'status--missing';
    return 'status--ineligible';
  }

  getLlpaClass(value: number | null): string {
    if (!value) return '';
    return value < 0 ? 'price--negative' : 'price--positive';
  }

  formatUpb = (v: number) => this.svc.formatUpb(v);
  formatPrice = (v: number | null) => this.svc.formatPrice(v);
  formatDate = (d: Date) => this.svc.formatDate(d);

  get selectionCount() { return this.svc.selectionCount; }
  get selectionUpb() { return this.svc.selectionUpb; }

  showingStart = computed(() => this.currentPage() * this.pageSize() + 1);
  showingEnd = computed(() => Math.min((this.currentPage() + 1) * this.pageSize(), this.totalRecords()));
}
