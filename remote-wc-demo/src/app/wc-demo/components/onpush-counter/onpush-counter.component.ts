import {
  Component, ChangeDetectionStrategy, ChangeDetectorRef,
  Output, EventEmitter, Input, OnInit, OnChanges, OnDestroy, SimpleChanges, inject
} from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Subject } from 'rxjs';

/**
 * ONPUSH change detection — illustrates all three valid update triggers.
 *
 * With ChangeDetectionStrategy.OnPush Angular skips this component's CD
 * subtree unless one of these happens:
 *
 *   1. An @Input() reference changes            → row A below
 *   2. An async pipe in the template emits      → row B below
 *   3. markForCheck() / detectChanges() called  → row C below
 *
 * The raw setInterval counter (row D) is a negative example:
 * it mutates state but the VIEW NEVER UPDATES because nothing
 * tells Angular to re-check this component.
 */
@Component({
  selector: 'app-onpush-counter',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AsyncPipe],
  template: `
    <div class="counter">

      <!-- ROW A: Input changes — here simulated with a parent-driven button -->
      <div class="counter__row">
        <span class="counter__label">
          <span class="trigger">Trigger 1</span> &#64;Input ref change
        </span>
        <span class="counter__value">{{ inputDrivenCount }}</span>
      </div>

      <!-- ROW B: async pipe — always works with OnPush -->
      <div class="counter__row">
        <span class="counter__label">
          <span class="trigger">Trigger 2</span> async pipe (auto)
        </span>
        <span class="counter__value">{{ asyncCount$ | async }}</span>
      </div>

      <!-- ROW C: markForCheck() explicit -->
      <div class="counter__row">
        <span class="counter__label">
          <span class="trigger">Trigger 3</span> markForCheck()
        </span>
        <span class="counter__value">{{ markedCount }}</span>
      </div>

      <!-- ROW D: NEGATIVE EXAMPLE — raw mutation, view never updates -->
      <div class="counter__row counter__row--broken">
        <span class="counter__label">
          <span class="trigger trigger--bad">✗ No trigger</span>
          raw mutation (frozen)
        </span>
        <span class="counter__value">{{ frozenCount }}</span>
        <span class="counter__actual">(actual: {{ frozenActual }})</span>
      </div>

      <div class="counter__controls">
        <button class="btn btn--input"   (click)="simulateInputChange()">
          +1 via Input
        </button>
        <button class="btn btn--mark"    (click)="incrementWithMark()">
          +1 + markForCheck
        </button>
        <button class="btn btn--danger"  (click)="reset()">Reset</button>
      </div>

      <div class="counter__log">
        <strong>CD runs:</strong> {{ cdRunCount }}
        <span class="badge badge--amber">OnPush</span>
        <span class="hint">(vs Default — see the difference!)</span>
      </div>
    </div>
  `,
  styles: [`
    .counter { display: flex; flex-direction: column; gap: 0.5rem; }

    .counter__row {
      display: flex; align-items: center; gap: 0.5rem;
      background: rgba(245,158,11,0.1); border-radius: 6px; padding: 5px 8px;
      font-size: 0.82rem; flex-wrap: wrap;
    }
    .counter__row--broken { background: rgba(239,68,68,0.08); }

    .counter__label { flex: 1; display: flex; align-items: center; gap: 0.4rem; }
    .counter__value { font-size: 1.25rem; font-weight: 700; color: #92400e; min-width: 2rem; text-align: right; }
    .counter__actual { font-size: 0.72rem; color: #ef4444; }

    .trigger {
      font-size: 0.68rem; padding: 1px 6px; background: #f59e0b;
      color: white; border-radius: 999px; white-space: nowrap; font-weight: 700;
    }
    .trigger--bad { background: #ef4444; }

    .counter__controls { display: flex; gap: 0.35rem; flex-wrap: wrap; }
    .btn {
      flex: 1; min-width: 80px; padding: 5px 4px;
      border: none; border-radius: 5px; cursor: pointer; font-size: 0.75rem;
      color: white;
    }
    .btn--input  { background: #6366f1; }
    .btn--input:hover { background: #4f46e5; }
    .btn--mark   { background: #f59e0b; }
    .btn--mark:hover  { background: #d97706; }
    .btn--danger { background: #ef4444; }
    .btn--danger:hover { background: #dc2626; }

    .counter__log {
      font-size: 0.78rem; display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;
    }
    .badge {
      padding: 1px 8px; border-radius: 999px; font-size: 0.72rem;
      font-weight: 700; color: white;
    }
    .badge--amber { background: #f59e0b; }
    .hint { font-size: 0.7rem; opacity: 0.6; }
  `]
})
export class OnPushCounterComponent implements OnInit, OnChanges, OnDestroy {
  @Input() resetSignal = 0;
  @Output() countChange = new EventEmitter<number>();

  private cdr = inject(ChangeDetectorRef);

  // Trigger 1 — simulated @Input change (increment then markForCheck internally)
  inputDrivenCount = 0;

  // Trigger 2 — async pipe: emits from a Subject, async pipe drives CD
  asyncCount$ = new Subject<number>();
  private asyncInternal = 0;

  // Trigger 3 — explicit markForCheck()
  markedCount = 0;

  // Negative example — raw mutation, never triggers CD
  frozenCount  = 0;   // what the VIEW shows (stays 0)
  frozenActual = 0;   // real value (advances but view is blind to it)

  cdRunCount = 0;

  private intervalId: ReturnType<typeof setInterval> | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['resetSignal'] && !changes['resetSignal'].firstChange) {
      this.reset();
    }
  }

  ngOnInit(): void {
    // This timer runs every second. It does THREE things:
    //   1. Advances the async$ Subject → async pipe triggers CD  (row B ✓)
    //   2. Advances frozenActual → raw mutation, no CD trigger   (row D ✗)
    this.intervalId = setInterval(() => {
      // Trigger 2: Subject.next() → async pipe detects emission → schedules CD
      this.asyncInternal++;
      this.asyncCount$.next(this.asyncInternal);

      // Negative: mutate state without informing Angular — view stays frozen
      this.frozenActual++;
      // frozenCount intentionally NOT updated here to show the frozen view
    }, 1000);
  }

  ngDoCheck(): void {
    this.cdRunCount++;
  }

  ngOnDestroy(): void {
    if (this.intervalId) clearInterval(this.intervalId);
    this.asyncCount$.complete();
  }

  // Trigger 1: simulate an @Input change by mutating then marking for check
  simulateInputChange(): void {
    this.inputDrivenCount++;
    // In a real app the parent would pass a new object reference.
    // Here we call markForCheck() to replicate what Angular does when
    // an @Input reference changes on an OnPush component.
    this.cdr.markForCheck();
    this.countChange.emit(this.inputDrivenCount);
  }

  // Trigger 3: mutate + markForCheck explicitly
  incrementWithMark(): void {
    this.markedCount++;
    this.cdr.markForCheck();   // without this line the view would NOT update
    this.countChange.emit(this.markedCount);
  }

  reset(): void {
    this.inputDrivenCount = 0;
    this.asyncInternal    = 0;
    this.markedCount      = 0;
    this.frozenCount      = 0;
    this.frozenActual     = 0;
    this.cdRunCount       = 0;
    this.asyncCount$.next(0);
    this.cdr.markForCheck();
  }
}
