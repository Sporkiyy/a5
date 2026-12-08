import { Injectable, effect, signal } from '@angular/core';
import { readJson, writeJson } from './storage';

export interface LogEntry {
  id: string;
  /** "Length", "Mass", ... or "Currency" */
  category: string;
  fromValue: number;
  fromSymbol: string;
  fromName: string;
  toValue: number;
  toSymbol: string;
  toName: string;
  /** Decimal places used when the entry is displayed. */
  digits: number;
  createdAt: number;
}

export type NewLogEntry = Omit<LogEntry, 'id' | 'createdAt'>;

const STORAGE_KEY = 'unit-converter.logbook';
const MAX_ENTRIES = 200;

function makeId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

@Injectable({ providedIn: 'root' })
export class LogbookService {
  private readonly _entries = signal<LogEntry[]>(readJson<LogEntry[]>(STORAGE_KEY) ?? []);

  /** Newest first. */
  readonly entries = this._entries.asReadonly();

  constructor() {
    effect(() => writeJson(STORAGE_KEY, this._entries()));
  }

  add(entry: NewLogEntry): LogEntry {
    const saved: LogEntry = { ...entry, id: makeId(), createdAt: Date.now() };
    this._entries.update((list) => [saved, ...list].slice(0, MAX_ENTRIES));
    return saved;
  }

  remove(id: string): void {
    this._entries.update((list) => list.filter((e) => e.id !== id));
  }

  /** Puts a deleted entry back in its original spot (used by "Undo"). */
  restore(entry: LogEntry): void {
    this._entries.update((list) =>
      [...list.filter((e) => e.id !== entry.id), entry].sort((a, b) => b.createdAt - a.createdAt),
    );
  }

  clear(): void {
    this._entries.set([]);
  }
}
