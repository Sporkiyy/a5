import { Component, computed, inject } from '@angular/core';
import { ConverterCard, ConvertFn } from '../../components/converter-card/converter-card';
import { formatAmount } from '../../core/format';
import { PrefsService } from '../../core/prefs.service';
import {
  CATEGORIES,
  MeasureKind,
  categoryById,
  convertMeasure,
  describeMeasure,
  isBelowAbsoluteZero,
} from '../../core/units';

@Component({
  selector: 'app-measure-page',
  imports: [ConverterCard],
  templateUrl: './measure-page.html',
  styleUrl: './measure-page.css',
})
export class MeasurePage {
  private readonly prefs = inject(PrefsService);

  protected readonly categories = CATEGORIES;

  protected readonly category = computed(() => categoryById(this.prefs.state().measureKind));
  protected readonly pair = computed(() => this.prefs.state().measurePairs[this.category().id]);
  protected readonly amount = computed(() => this.prefs.state().measureAmount);

  protected readonly convertFn = computed<ConvertFn>(() => {
    const category = this.category();
    return (value, from, to) => convertMeasure(category, value, from, to);
  });

  protected readonly note = computed(() => describeMeasure(this.category(), this.pair().from, this.pair().to));

  protected readonly warning = computed(() => {
    const amount = this.amount();
    if (this.category().id !== 'temperature' || amount === null) return '';
    return isBelowAbsoluteZero(amount, this.pair().from)
      ? 'That’s colder than absolute zero, which can’t happen in real life. Here’s the math anyway.'
      : '';
  });

  protected readonly fromUnit = computed(() => this.category().units.find((u) => u.id === this.pair().from));

  protected readonly equivalents = computed(() => {
    const amount = this.amount();
    const category = this.category();
    const from = this.pair().from;
    if (amount === null || !Number.isFinite(amount)) return [];
    return category.units
      .filter((u) => u.id !== from)
      .map((u) => {
        const value = convertMeasure(category, amount, from, u.id);
        return { unit: u, text: value === null ? '—' : formatAmount(value) };
      });
  });

  protected readonly amountText = computed(() => {
    const amount = this.amount();
    return amount === null || !Number.isFinite(amount) ? '' : formatAmount(amount);
  });

  protected selectCategory(kind: MeasureKind): void {
    this.prefs.patch({ measureKind: kind });
  }

  protected setAmount(amount: number | null): void {
    this.prefs.patch({ measureAmount: amount });
  }

  protected setFrom(from: string): void {
    this.prefs.setPair(this.category().id, { from });
  }

  protected setTo(to: string): void {
    this.prefs.setPair(this.category().id, { to });
  }
}
