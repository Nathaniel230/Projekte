import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HourlyforecastCard } from './hourlyforecast-card';

describe('HourlyforecastCard', () => {
  let component: HourlyforecastCard;
  let fixture: ComponentFixture<HourlyforecastCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HourlyforecastCard],
    }).compileComponents();

    fixture = TestBed.createComponent(HourlyforecastCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
