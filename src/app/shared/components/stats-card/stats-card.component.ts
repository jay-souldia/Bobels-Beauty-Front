import { Component, input } from '@angular/core';
import { CardModule } from 'primeng/card';

export interface StatCardTrend {
  value: number;
  direction: 'up' | 'down';
}

@Component({
  selector: 'app-stats-card',
  standalone: true,
  imports: [CardModule],
  templateUrl: './stats-card.component.html'
})
export class StatsCardComponent {
  title = input.required<string>();
  value = input.required<string | number>();
  icon = input<string>('');
  trend = input<StatCardTrend | undefined>(undefined);
}
