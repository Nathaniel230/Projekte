import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { TravelService } from '../../services/travel.service';
import { FitnessService } from '../../services/fitness.service';
import { FlashcardService } from '../../services/flashcard.service';
import { SkillService } from '../../services/skill.service';
import { FinanceService } from '../../services/finance.service';
import { JournalService } from '../../services/journal.service';
import { CalendarService } from '../../services/calendar.service';

@Component({
  // Angular 22 nutzt standardmässig OnPush. Eager + zone.js: Die Anzeige aktualisiert sich
  // automatisch, sobald z.B. eine HTTP-Antwort ankommt.
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  loaded = false;

  constructor(
    public travel: TravelService,
    public fitness: FitnessService,
    public flashcards: FlashcardService,
    public skills: SkillService,
    public finance: FinanceService,
    public journal: JournalService,
    public calendar: CalendarService,
  ) {}

  ngOnInit(): void {
    const month = new Date().toISOString().slice(0, 7);
    forkJoin({
      travel: this.travel.loadMarkers(),
      fitness: this.fitness.loadAll(),
      flashcards: this.flashcards.loadDecks(),
      skills: this.skills.loadCategories(),
      finance: this.finance.loadMonth(month),
      savings: this.finance.loadSavings(),
      journal: this.journal.loadEntries(),
      calendar: this.calendar.loadMonth(month),
    }).subscribe(() => {
      this.loaded = true;
    });
  }

  get todayEvents() {
    const today = new Date().toISOString().split('T')[0];
    return this.calendar.getEventsForDate(today);
  }

  get tomorrowEvents() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return this.calendar.getEventsForDate(d.toISOString().split('T')[0]);
  }

  get recentWorkouts() {
    return this.fitness.workouts.slice(0, 3);
  }

  formatWorkoutDate(dateStr: string): string {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(); yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Heute';
    if (d.toDateString() === yesterday.toDateString()) return 'Gestern';
    return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
  }
}
