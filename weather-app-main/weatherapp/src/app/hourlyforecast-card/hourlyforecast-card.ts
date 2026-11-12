import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-hourlyforecast-card',
  imports: [],
  templateUrl: './hourlyforecast-card.html',
  styleUrl: './hourlyforecast-card.scss',
})
export class HourlyforecastCard {
  @Input() time: string = '';
  @Input() icon: string = '';
  @Input() temp: string = '';
}
