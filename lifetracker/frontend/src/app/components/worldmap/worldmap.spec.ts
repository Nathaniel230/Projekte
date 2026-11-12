import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Worldmap } from './worldmap';

describe('Worldmap', () => {
  let component: Worldmap;
  let fixture: ComponentFixture<Worldmap>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Worldmap],
    }).compileComponents();

    fixture = TestBed.createComponent(Worldmap);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
