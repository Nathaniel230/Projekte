import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-dailyforecast-card',
  imports: [],
  templateUrl: './dailyforecast-card.html',
  styleUrl: './dailyforecast-card.scss',
})
export class DailyforecastCard {
  @Input() day: string = '';
  @Input() icon: string = '';
  @Input() high: string = '';
  @Input() low: string = '';
}
