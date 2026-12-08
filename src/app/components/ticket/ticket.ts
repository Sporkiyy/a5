import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { formatAmount } from '../../core/format';
import { LogEntry } from '../../core/logbook.service';

@Component({
  selector: 'app-ticket',
  imports: [DatePipe],
  templateUrl: './ticket.html',
  styleUrl: './ticket.css',
})
export class Ticket {
  readonly entry = input.required<LogEntry>();
  readonly removable = input(false);
  readonly remove = output<void>();

  protected readonly kind = computed(() => this.entry().category.toLowerCase());
  protected readonly fromText = computed(() => formatAmount(this.entry().fromValue, this.entry().digits));
  protected readonly toText = computed(() => formatAmount(this.entry().toValue, this.entry().digits));
}
