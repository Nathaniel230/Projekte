import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { JournalService } from '../../services/journal.service';

@Component({
  // Angular 22 nutzt standardmässig OnPush. Eager + zone.js: Die Anzeige aktualisiert sich
  // automatisch, sobald z.B. eine HTTP-Antwort ankommt.
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-journal',
  imports: [CommonModule, FormsModule],
  templateUrl: './journal.html',
  styleUrl: './journal.scss',
})
export class Journal implements OnInit {
  today = new Date().toISOString().split('T')[0];
  selectedDate = this.today;
  content = '';
  mood = '';
  saving = false;
  moods = [
    { emoji: '😊', label: 'Super' },
    { emoji: '🙂', label: 'Gut' },
    { emoji: '😐', label: 'Okay' },
    { emoji: '😔', label: 'Meh' },
    { emoji: '😢', label: 'Schlecht' },
  ];

  constructor(public svc: JournalService) {}

  ngOnInit(): void {
    this.svc.loadEntries().subscribe(() => {
      this.loadDateEntry();
    });
  }

  loadDateEntry(): void {
    const entry = this.svc.getEntryForDate(this.selectedDate);
    this.content = entry?.content ?? '';
    this.mood = entry?.mood ?? '';
  }

  onDateChange(): void {
    this.loadDateEntry();
  }

  selectMood(emoji: string): void {
    this.mood = this.mood === emoji ? '' : emoji;
  }

  save(): void {
    if (!this.content.trim()) return;
    this.saving = true;
    this.svc.saveEntry(this.content, this.mood, this.selectedDate).subscribe(() => {
      this.saving = false;
      this.svc.loadEntries().subscribe();
    });
  }

  deleteEntry(id: number): void {
    this.svc.deleteEntry(id).subscribe(() => {
      if (this.svc.getEntryForDate(this.selectedDate) === undefined) {
        this.content = '';
        this.mood = '';
      }
    });
  }

  formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    if (d.toISOString().split('T')[0] === this.today) return 'Heute';
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    if (d.toISOString().split('T')[0] === yesterday.toISOString().split('T')[0]) return 'Gestern';
    return d.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: 'short' });
  }

  get wordCount(): number {
    return this.content.trim() ? this.content.trim().split(/\s+/).length : 0;
  }
}
