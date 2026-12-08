import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { readJson, writeJson } from './storage';

/**
 * ExchangeRate-API "Open Access" endpoint (https://www.exchangerate-api.com/docs/free).
 * No API key needed; rates refresh once a day. Their terms ask apps to cache
 * the response and to credit them, so we store it until the API's own
 * "next update" time and link back in the footer.
 */
const ENDPOINT = 'https://open.er-api.com/v6/latest/';
const BASE = 'USD';
const CACHE_KEY = 'unit-converter.rates';

interface ApiResponse {
  result: 'success' | 'error';
  base_code: string;
  time_last_update_unix: number;
  time_next_update_unix: number;
  rates: Record<string, number>;
  'error-type'?: string;
}

export interface RatesSnapshot {
  base: string;
  /** Units of each currency per 1 `base`. */
  rates: Record<string, number>;
  /** Milliseconds since epoch. */
  updatedAt: number;
  nextUpdateAt: number;
}

export type RatesStatus = 'idle' | 'loading' | 'ready' | 'error';

@Injectable({ providedIn: 'root' })
export class RatesService {
  private readonly http = inject(HttpClient);

  readonly status = signal<RatesStatus>('idle');
  readonly snapshot = signal<RatesSnapshot | null>(readJson<RatesSnapshot>(CACHE_KEY));
  /** Set when the latest fetch failed (we may still be showing cached rates). */
  readonly error = signal<string | null>(null);

  /** Fetches rates unless today's cached copy is still fresh. */
  load(force = false): void {
    const cached = this.snapshot();
    if (!force && cached && Date.now() < cached.nextUpdateAt) {
      this.status.set('ready');
      return;
    }
    if (this.status() === 'loading') return;

    this.status.set('loading');
    this.error.set(null);

    this.http.get<ApiResponse>(ENDPOINT + BASE).subscribe({
      next: (res) => {
        if (res.result !== 'success' || !res.rates) {
          this.fail(`The rate service answered with an error (${res['error-type'] ?? 'unknown'}).`);
          return;
        }
        const snap: RatesSnapshot = {
          base: res.base_code,
          rates: res.rates,
          updatedAt: res.time_last_update_unix * 1000,
          nextUpdateAt: res.time_next_update_unix * 1000,
        };
        this.snapshot.set(snap);
        writeJson(CACHE_KEY, snap);
        this.status.set('ready');
      },
      error: () => this.fail('Couldn’t reach the exchange-rate service. Check your connection and try again.'),
    });
  }

  private fail(message: string): void {
    this.error.set(message);
    this.status.set('error');
  }
}
