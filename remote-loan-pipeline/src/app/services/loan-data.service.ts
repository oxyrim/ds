import { Injectable, signal, computed } from '@angular/core';
import { Loan, PipelineSummary, LoanSourceStat, LoanStatus, LoanSource } from '../models/loan.model';

const PRODUCTS = [
  '30YR Fixed Standard',
  '15YR Fixed Standard',
  '30YR Fixed Jumbo',
  '15YR Fixed High Balance',
  '30YR Fixed Standard',
  '30YR Fixed Standard'
];

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateLoan(index: number): Loan {
  const source: LoanSource = index % 5 === 3 ? 'Imported' : 'DU';
  const statuses: LoanStatus[] = ['Ready for Pricing', 'Ready for Pricing', 'Ready for Pricing', 'Missing Data', 'Missing Data'];
  const status = index > 3 ? randomElement(statuses) : 'Ready for Pricing';
  const baseNum = 78912344 + index;
  const hasPrice = source !== 'Imported' || index % 2 === 0;
  const basePrice = hasPrice ? +(randomBetween(99.5, 100.5)).toFixed(3) : null;
  const srp = basePrice ? +(randomBetween(0.1, 1.0)).toFixed(3) : null;
  const llpas = basePrice ? +((Math.random() > 0.5 ? 1 : -1) * randomBetween(0.0, 0.2)).toFixed(3) : null;
  const allInPrice = basePrice && srp && llpas !== null ? +(basePrice + (srp ?? 0) + (llpas ?? 0)).toFixed(3) : null;
  const upb = Math.round(randomBetween(150000, 750000) / 1000) * 1000;
  const minutesAgo = index === 0 ? 30 : index * 60 + Math.floor(Math.random() * 60);
  const lastUpdated = new Date(Date.now() - minutesAgo * 60 * 1000);

  return {
    id: `loan-${index}`,
    sellerLoanId: source === 'Imported' ? `SL-IMP-${String(567 + index).padStart(7, '0')}` : `SL-${baseNum}`,
    source,
    caseFileId: source === 'DU' ? `CF-2024-${String(12344 + index).padStart(8, '0')}` : null,
    productName: PRODUCTS[index % PRODUCTS.length],
    servicing: index % 3 === 0 ? 'Released' : 'Retained',
    basePrice,
    srp: srp ? -Math.abs(srp) : null,
    llpas,
    allInPrice,
    upb,
    lastUpdated,
    status
  };
}

// Pre-generate 1,245 loans
const ALL_LOANS: Loan[] = Array.from({ length: 1245 }, (_, i) => generateLoan(i));

@Injectable({ providedIn: 'root' })
export class LoanDataService {
  private readonly _allLoans = ALL_LOANS;

  readonly searchTerm = signal('');
  readonly statusFilter = signal<string>('all');
  readonly currentPage = signal(0);
  readonly pageSize = signal(25);
  readonly selectedIds = signal<Set<string>>(new Set());

  readonly filteredLoans = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const status = this.statusFilter();

    return this._allLoans.filter(loan => {
      const matchesStatus = status === 'all' || loan.status === status;
      const matchesTerm = !term ||
        loan.sellerLoanId.toLowerCase().includes(term) ||
        (loan.caseFileId ?? '').toLowerCase().includes(term);
      return matchesStatus && matchesTerm;
    });
  });

  readonly pagedLoans = computed(() => {
    const start = this.currentPage() * this.pageSize();
    return this.filteredLoans().slice(start, start + this.pageSize());
  });

  readonly totalRecords = computed(() => this.filteredLoans().length);

  readonly summary = computed((): PipelineSummary => {
    const loans = this._allLoans;
    return {
      totalLoans: loans.length,
      totalUpb: loans.reduce((s, l) => s + l.upb, 0),
      readyForPricing: loans.filter(l => l.status === 'Ready for Pricing').length,
      readyForPricingUpb: loans.filter(l => l.status === 'Ready for Pricing').reduce((s, l) => s + l.upb, 0),
      missingData: loans.filter(l => l.status === 'Missing Data').length,
      missingDataUpb: loans.filter(l => l.status === 'Missing Data').reduce((s, l) => s + l.upb, 0),
      ineligible: loans.filter(l => l.status === 'Ineligible').length
    };
  });

  readonly loanSources = computed((): LoanSourceStat[] => {
    const duCount = this._allLoans.filter(l => l.source === 'DU').length;
    const importedCount = this._allLoans.filter(l => l.source === 'Imported').length;
    const total = this._allLoans.length;
    return [
      {
        label: 'From Desktop Underwriter',
        count: duCount,
        upb: this._allLoans.filter(l => l.source === 'DU').reduce((s, l) => s + l.upb, 0),
        percentage: Math.round((duCount / total) * 100),
        color: '#2563eb'
      },
      {
        label: 'Imported by User',
        count: importedCount,
        upb: this._allLoans.filter(l => l.source === 'Imported').reduce((s, l) => s + l.upb, 0),
        percentage: Math.round((importedCount / total) * 100),
        color: '#93c5fd'
      }
    ];
  });

  setSearch(term: string): void { this.searchTerm.set(term); this.currentPage.set(0); }
  setStatusFilter(status: string): void { this.statusFilter.set(status); this.currentPage.set(0); }
  setPage(page: number): void { this.currentPage.set(page); }

  toggleSelection(id: string): void {
    this.selectedIds.update(ids => {
      const next = new Set(ids);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  selectAll(select: boolean): void {
    if (select) {
      this.selectedIds.set(new Set(this.pagedLoans().map(l => l.id)));
    } else {
      this.selectedIds.set(new Set());
    }
  }

  isSelected(id: string): boolean { return this.selectedIds().has(id); }

  get selectionCount(): number { return this.selectedIds().size; }

  get selectionUpb(): number {
    const ids = this.selectedIds();
    return this._allLoans.filter(l => ids.has(l.id)).reduce((s, l) => s + l.upb, 0);
  }

  formatUpb(value: number): string {
    if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`;
    if (value >= 1_000_000)     return `$${(value / 1_000_000).toFixed(1)}M`;
    return `$${value.toLocaleString()}`;
  }

  formatPrice(value: number | null): string {
    if (value === null) return '–';
    return value.toFixed(3);
  }

  formatDate(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) {
      if (diffMins < 2) return 'Just now';
      return `${diffMins}m ago`;
    }
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) {
      const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      return `Yesterday, ${time}`;
    }
    const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    return `Today, ${time}`;
  }
}
