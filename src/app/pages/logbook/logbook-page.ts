import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Ticket } from '../../components/ticket/ticket';
import { LogEntry, LogbookService } from '../../core/logbook.service';
import { MEASURE_LABELS } from '../../core/units';

const ALL = 'All';
const CATEGORY_ORDER = [...MEASURE_LABELS, 'Currency'];

@Component({
  selector: 'app-logbook-page',
  imports: [FormsModule, RouterLink, Ticket],
  templateUrl: './logbook-page.html',
  styleUrl: './logbook-page.css',
})
export class LogbookPage {
  protected readonly logbook = inject(LogbookService);
  private readonly injector = inject(Injector);

  protected readonly filter = signal(ALL);
  protected readonly sort = signal<'newest' | 'oldest'>('newest');
  protected readonly lastDeleted = signal<LogEntry | null>(null);
  private readonly undoButton = viewChild<ElementRef<HTMLButtonElement>>('undoButton');

  protected readonly total = computed(() => this.logbook.entries().length);

  /** Filter chips: "All" plus every category that has at least one entry. */
  protected readonly chips = computed(() => {
    const entries = this.logbook.entries();
    const chips = [{ name: ALL, count: entries.length }];
    for (const name of CATEGORY_ORDER) {
      const count = entries.filter((e) => e.category === name).length;
      if (count) chips.push({ name, count });
    }
    return chips;
  });

  /** Falls back to "All" if the chosen category has been emptied. */
  protected readonly activeFilter = computed(() =>
    this.chips().some((c) => c.name === this.filter()) ? this.filter() : ALL,
  );

  protected readonly visible = computed(() => {
    const filter = this.activeFilter();
    const list = this.logbook.entries().filter((e) => filter === ALL || e.category === filter);
    return this.sort() === 'oldest' ? [...list].reverse() : list;
  });

  protected remove(entry: LogEntry): void {
    this.logbook.remove(entry.id);
    this.lastDeleted.set(entry);
    // The deleted ticket's button is gone, so put focus on "Undo" instead of losing it.
    afterNextRender(() => this.undoButton()?.nativeElement.focus(), { injector: this.injector });
  }

  protected undo(): void {
    const entry = this.lastDeleted();
    if (!entry) return;
    this.logbook.restore(entry);
    this.lastDeleted.set(null);
  }

  protected clearAll(): void {
    const n = this.total();
    if (confirm(`Delete all ${n} logged conversion${n === 1 ? '' : 's'}? This can’t be undone.`)) {
      this.logbook.clear();
      this.lastDeleted.set(null);
    }
  }
}
