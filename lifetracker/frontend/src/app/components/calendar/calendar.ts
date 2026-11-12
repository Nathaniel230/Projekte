import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CalendarService, CalendarEvent } from '../../services/calendar.service';

interface CalendarDay {
  date: string;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  events: CalendarEvent[];
}

@Component({
  // Angular 22 nutzt standardmässig OnPush. Eager + zone.js: Die Anzeige aktualisiert sich
  // automatisch, sobald z.B. eine HTTP-Antwort ankommt.
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-calendar',
  imports: [CommonModule, FormsModule],
  templateUrl: './calendar.html',
  styleUrl: './calendar.scss',
})
export class Calendar implements OnInit {
  currentDate = new Date();
  days: CalendarDay[] = [];
  weekDays = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  selectedDate: string | null = null;
  showAddForm = false;

  newTitle = '';
  newTime = '';
  newDescription = '';
  newColor = '#6366f1';
  eventColors = ['#6366f1', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

  constructor(public svc: CalendarService) {}

  ngOnInit(): void {
    this.loadMonth();
  }

  get monthLabel(): string {
    const months = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
    return `${months[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
  }

  get monthKey(): string {
    return `${this.currentDate.getFullYear()}-${String(this.currentDate.getMonth() + 1).padStart(2, '0')}`;
  }

  get selectedEvents(): CalendarEvent[] {
    return this.selectedDate ? this.svc.getEventsForDate(this.selectedDate) : [];
  }

  get selectedDateLabel(): string {
    if (!this.selectedDate) return '';
    const d = new Date(this.selectedDate);
    return d.toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  }

  loadMonth(): void {
    this.svc.loadMonth(this.monthKey).subscribe(() => {
      this.buildCalendar();
    });
  }

  prevMonth(): void {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1, 1);
    this.loadMonth();
  }

  nextMonth(): void {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 1);
    this.loadMonth();
  }

  buildCalendar(): void {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const today = new Date().toISOString().split('T')[0];

    let startDay = firstDay.getDay() - 1;
    if (startDay < 0) startDay = 6;

    this.days = [];

    for (let i = startDay - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      this.days.push(this.makeDay(d, false, today));
    }

    for (let i = 1; i <= lastDay.getDate(); i++) {
      const d = new Date(year, month, i);
      this.days.push(this.makeDay(d, true, today));
    }

    const remaining = 42 - this.days.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month + 1, i);
      this.days.push(this.makeDay(d, false, today));
    }
  }

  private makeDay(d: Date, isCurrentMonth: boolean, today: string): CalendarDay {
    const date = d.toISOString().split('T')[0];
    return {
      date,
      day: d.getDate(),
      isCurrentMonth,
      isToday: date === today,
      events: this.svc.getEventsForDate(date),
    };
  }

  selectDay(day: CalendarDay): void {
    this.selectedDate = day.date;
    this.showAddForm = false;
  }

  openAddForm(): void {
    this.newTitle = '';
    this.newTime = '';
    this.newDescription = '';
    this.newColor = '#6366f1';
    this.showAddForm = true;
  }

  saveEvent(): void {
    if (!this.newTitle.trim() || !this.selectedDate) return;
    this.svc.addEvent({
      title: this.newTitle, description: this.newDescription,
      event_date: this.selectedDate, event_time: this.newTime, color: this.newColor,
    }).subscribe(() => {
      this.showAddForm = false;
      this.svc.loadMonth(this.monthKey).subscribe(() => {
        this.buildCalendar();
      });
    });
  }

  deleteEvent(id: number): void {
    this.svc.deleteEvent(id).subscribe(() => {
      this.buildCalendar();
    });
  }
}
