import {
  Component, Output, EventEmitter, OnInit, OnDestroy, OnChanges, Input, SimpleChanges
} from '@angular/core';

/**
 * DEFAULT change detection (ChangeDetectionStrategy.Default — the Angular default).
 *
 * Zone.js patches setInterval. When the interval fires:
 *   setInterval callback runs
 *   → Zone.js intercepts
 *   → notifies Angular that async work completed
 *   → Angular runs change detection on the WHOLE tree
 *   → every binding is re-evaluated
 *   → view updates automatically
 *
 * You never need to call cdr.markForCheck() or anything else.
 */
@Component({
  selector: 'app-default-counter',
  standalone: true,
  template: `
    <div class="counter">
      <div class="counter__display">
        <span class="counter__label">Auto (Zone tick)</span>
        <span class="counter__value">{{ autoCount }}</span>
      </div>
      <div class="counter__display">
        <span class="counter__label">Manual (button)</span>
        <span class="counter__value">{{ manualCount }}</span>
      </div>

      <div class="counter__controls">
        <button class="btn" (click)="increment()">+1 Manual</button>
        <button class="btn btn--danger" (click)="reset()">Reset</button>
      </div>

      <div class="counter__log">
        <strong>CD runs:</strong> {{ cdRunCount }}
        <span class="badge badge--green">Default</span>
      </div>
    </div>
  `,
  styles: [`
    .counter { display: flex; flex-direction: column; gap: 0.6rem; }
    .counter__display {
      display: flex; justify-content: space-between; align-items: center;
      background: rgba(34,197,94,0.1); border-radius: 6px; padding: 6px 10px;
    }
    .counter__label { font-size: 0.8rem; opacity: 0.8; }
    .counter__value { font-size: 1.4rem; font-weight: 700; color: #166534; }
    .counter__controls { display: flex; gap: 0.4rem; }
    .btn {
      flex: 1; padding: 6px; background: #22c55e; color: white;
      border: none; border-radius: 5px; cursor: pointer; font-size: 0.82rem;
    }
    .btn:hover { background: #16a34a; }
    .btn--danger { background: #ef4444; }
    .btn--danger:hover { background: #dc2626; }
    .counter__log {
      font-size: 0.78rem; display: flex; align-items: center; gap: 0.4rem;
    }
    .badge {
      padding: 1px 8px; border-radius: 999px; font-size: 0.72rem;
      font-weight: 700; color: white;
    }
    .badge--green { background: #22c55e; }
  `]
})
export class DefaultCounterComponent implements OnInit, OnChanges, OnDestroy {
  @Input() resetSignal = 0;
  @Output() countChange = new EventEmitter<number>();

  autoCount   = 0;
  manualCount = 0;
  cdRunCount  = 0;   // incremented in ngDoCheck to show CD frequency

  private intervalId: ReturnType<typeof setInterval> | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['resetSignal'] && !changes['resetSignal'].firstChange) {
      this.reset();
    }
  }

  ngOnInit(): void {
    // Zone.js wraps setInterval — every tick causes Angular to run CD
    this.intervalId = setInterval(() => {
      this.autoCount++;
      this.countChange.emit(this.autoCount + this.manualCount);
    }, 1000);
  }

  ngDoCheck(): void {
    // ngDoCheck is called every time Angular runs CD on this component.
    // With Default CD this fires on EVERY zone event — even mouse moves.
    this.cdRunCount++;
  }

  ngOnDestroy(): void {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  increment(): void {
    this.manualCount++;
    this.countChange.emit(this.autoCount + this.manualCount);
  }

  reset(): void {
    this.autoCount = 0;
    this.manualCount = 0;
    this.cdRunCount = 0;
  }
}
