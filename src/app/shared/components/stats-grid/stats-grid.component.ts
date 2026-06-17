import { Component, input } from '@angular/core';
import { StatsCardComponent, StatCardTrend } from '../stats-card/stats-card.component';

export interface StatCard {
  title: string;
  value: string | number;
  icon?: string;
  trend?: StatCardTrend;
}

@Component({
  selector: 'app-stats-grid',
  standalone: true,
  imports: [StatsCardComponent],
  templateUrl: './stats-grid.component.html'
})
export class StatsGridComponent {
  stats = input<StatCard[]>([]);
}
