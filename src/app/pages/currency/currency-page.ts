import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ConverterCard, ConvertFn } from '../../components/converter-card/converter-card';
import { formatAmount } from '../../core/format';
import { PrefsService } from '../../core/prefs.service';
import { RatesService } from '../../core/rates.service';
import { UnitOption } from '../../core/units';

/** Shown first in the dropdowns and the rate board. */
const POPULAR = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'MXN', 'KRW', 'CNY', 'INR', 'AUD', 'CHF'];

const names = new Intl.DisplayNames(['en'], { type: 'currency' });
function currencyName(code: string): string {
  try {
    return names.of(code) ?? code;
  } catch {
    return code;
  }
}

@Component({
  selector: 'app-currency-page',
  imports: [ConverterCard, FormsModule, DatePipe],
  templateUrl: './currency-page.html',
  styleUrl: './currency-page.css',
})
export class CurrencyPage {
  protected readonly rates = inject(RatesService);
  private readonly prefs = inject(PrefsService);

  protected readonly query = signal('');

  protected readonly amount = computed(() => this.prefs.state().currencyAmount);
  protected readonly from = computed(() => this.prefs.state().currencyFrom);
  protected readonly to = computed(() => this.prefs.state().currencyTo);

  constructor() {
    this.rates.load();
  }

  protected readonly currencies = computed<UnitOption[]>(() => {
    const snap = this.rates.snapshot();
    if (!snap) return [];
    const codes = Object.keys(snap.rates);
    const popular = POPULAR.filter((c) => codes.includes(c));
    const rest = codes.filter((c) => !POPULAR.includes(c)).sort();
    return [
      ...popular.map((code) => ({ id: code, symbol: code, label: currencyName(code), group: 'Popular' })),
      ...rest.map((code) => ({ id: code, symbol: code, label: currencyName(code), group: 'All currencies' })),
    ];
  });

  /** Cross rate via the USD base: amount × (to per USD) ÷ (from per USD). */
  protected readonly convertFn = computed<ConvertFn>(() => {
    const rates = this.rates.snapshot()?.rates ?? {};
    return (value, from, to) => {
      const a = rates[from];
      const b = rates[to];
      return a && b ? (value * b) / a : null;
    };
  });

  protected readonly note = computed(() => {
    const rate = this.convertFn()(1, this.from(), this.to());
    return rate === null ? '' : `1 ${this.from()} = ${formatAmount(rate, 4)} ${this.to()}`;
  });

  private readonly board = computed(() => {
    const convert = this.convertFn();
    const from = this.from();
    return this.currencies()
      .filter((c) => c.id !== from)
      .map((c) => {
        const rate = convert(1, from, c.id);
        return { code: c.id, name: c.label, rate: rate === null ? '—' : formatAmount(rate, 4) };
      });
  });

  protected readonly filteredBoard = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.board();
    return this.board().filter((row) => row.code.toLowerCase().includes(q) || row.name.toLowerCase().includes(q));
  });

  protected readonly boardSize = computed(() => this.board().length);

  protected setAmount(amount: number | null): void {
    this.prefs.patch({ currencyAmount: amount });
  }

  protected setFrom(code: string): void {
    this.prefs.patch({ currencyFrom: code });
  }

  protected setTo(code: string): void {
    this.prefs.patch({ currencyTo: code });
  }

  protected retry(): void {
    this.rates.load(true);
  }
}
