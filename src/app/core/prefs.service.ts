import { Injectable, effect, signal } from '@angular/core';
import { CATEGORIES, MeasureKind, categoryById } from './units';
import { readJson, writeJson } from './storage';

export interface UnitPair {
  from: string;
  to: string;
}

/** What the user last had on screen, so leaving a page never loses their work. */
export interface Prefs {
  measureKind: MeasureKind;
  measureAmount: number | null;
  measurePairs: Record<MeasureKind, UnitPair>;
  currencyAmount: number | null;
  currencyFrom: string;
  currencyTo: string;
}

const STORAGE_KEY = 'unit-converter.prefs';

function defaultPairs(): Record<MeasureKind, UnitPair> {
  const pairs = {} as Record<MeasureKind, UnitPair>;
  for (const c of CATEGORIES) pairs[c.id] = { from: c.defaultFrom, to: c.defaultTo };
  return pairs;
}

const DEFAULTS: Prefs = {
  measureKind: 'length',
  measureAmount: 12,
  measurePairs: defaultPairs(),
  currencyAmount: 100,
  currencyFrom: 'USD',
  currencyTo: 'EUR',
};

/** Merge saved prefs over the defaults, dropping anything that no longer exists. */
function load(): Prefs {
  const saved = readJson<Partial<Prefs>>(STORAGE_KEY) ?? {};
  const prefs: Prefs = { ...DEFAULTS, ...saved, measurePairs: defaultPairs() };
  prefs.measureKind = categoryById(prefs.measureKind).id;

  for (const c of CATEGORIES) {
    const pair = saved.measurePairs?.[c.id];
    const ids = c.units.map((u) => u.id);
    if (pair && ids.includes(pair.from) && ids.includes(pair.to)) prefs.measurePairs[c.id] = pair;
  }
  return prefs;
}

@Injectable({ providedIn: 'root' })
export class PrefsService {
  readonly state = signal<Prefs>(load());

  constructor() {
    effect(() => writeJson(STORAGE_KEY, this.state()));
  }

  patch(changes: Partial<Prefs>): void {
    this.state.update((s) => ({ ...s, ...changes }));
  }

  setPair(kind: MeasureKind, changes: Partial<UnitPair>): void {
    this.state.update((s) => ({
      ...s,
      measurePairs: { ...s.measurePairs, [kind]: { ...s.measurePairs[kind], ...changes } },
    }));
  }
}
