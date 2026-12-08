import { Component, computed, inject, input, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { formatAmount } from '../../core/format';
import { LogbookService } from '../../core/logbook.service';
import { UnitOption } from '../../core/units';

export type ConvertFn = (value: number, from: string, to: string) => number | null;

interface UnitGroup {
  name: string | null;
  units: readonly UnitOption[];
}

let nextId = 0;

/** Shared by the Measure and Currency pages; each page supplies its own units and convert function. */
@Component({
  selector: 'app-converter-card',
  imports: [FormsModule],
  templateUrl: './converter-card.html',
  styleUrl: './converter-card.css',
})
export class ConverterCard {
  private readonly logbook = inject(LogbookService);
  protected readonly uid = `converter-${nextId++}`;

  readonly heading = input.required<string>();
  /** Category name stamped on saved tickets ("Length", "Currency", ...). */
  readonly category = input.required<string>();
  readonly units = input.required<readonly UnitOption[]>();
  readonly convert = input.required<ConvertFn>();
  /** Explanation under the result, e.g. "1 in = 2.54 cm". */
  readonly note = input('');
  readonly warning = input('');
  /** Max decimal places in the result. */
  readonly digits = input(4);

  readonly amount = model<number | null>(1);
  readonly from = model.required<string>();
  readonly to = model.required<string>();

  protected readonly groups = computed<UnitGroup[]>(() => {
    const byGroup = new Map<string | null, UnitOption[]>();
    for (const unit of this.units()) {
      const name = unit.group ?? null;
      byGroup.set(name, [...(byGroup.get(name) ?? []), unit]);
    }
    return [...byGroup].map(([name, units]) => ({ name, units }));
  });

  protected readonly fromUnit = computed(() => this.units().find((u) => u.id === this.from()));
  protected readonly toUnit = computed(() => this.units().find((u) => u.id === this.to()));

  protected readonly hasAmount = computed(() => {
    const a = this.amount();
    return typeof a === 'number' && Number.isFinite(a);
  });

  protected readonly result = computed(() => {
    const a = this.amount();
    if (!this.hasAmount() || a === null) return null;
    return this.convert()(a, this.from(), this.to());
  });

  protected readonly resultText = computed(() => {
    const r = this.result();
    return r === null ? '—' : formatAmount(r, this.digits());
  });

  protected readonly justLogged = signal(false);
  private resetTimer?: ReturnType<typeof setTimeout>;

  protected swap(): void {
    const from = this.from();
    this.from.set(this.to());
    this.to.set(from);
  }

  protected log(): void {
    const result = this.result();
    const amount = this.amount();
    const from = this.fromUnit();
    const to = this.toUnit();
    if (result === null || amount === null || !from || !to) return;

    this.logbook.add({
      category: this.category(),
      fromValue: amount,
      fromSymbol: from.symbol,
      fromName: from.label,
      toValue: result,
      toSymbol: to.symbol,
      toName: to.label,
      digits: this.digits(),
    });

    this.justLogged.set(true);
    clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => this.justLogged.set(false), 1800);
  }
}
