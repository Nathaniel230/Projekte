import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyforecastCard } from './dailyforecast-card';

describe('DailyforecastCard', () => {
  let component: DailyforecastCard;
  let fixture: ComponentFixture<DailyforecastCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DailyforecastCard],
    }).compileComponents();

    fixture = TestBed.createComponent(DailyforecastCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
