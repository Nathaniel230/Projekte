import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FitnessService, WorkoutExercise, PlanDay } from '../../services/fitness.service';

@Component({
  // Angular 22 nutzt standardmässig OnPush. Eager + zone.js: Die Anzeige aktualisiert sich
  // automatisch, sobald z.B. eine HTTP-Antwort ankommt.
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-fitness',
  imports: [CommonModule, FormsModule],
  templateUrl: './fitness.html',
  styleUrl: './fitness.scss',
})
export class Fitness implements OnInit {
  view: 'overview' | 'log' = 'overview';

  newWorkout = { name: '', duration_minutes: 45, workout_date: '', notes: '' };
  newExercises: WorkoutExercise[] = [];

  editingPlanDay: number | null = null;
  planEditLabel = '';
  planEditRest = false;

  newRecordName = '';
  newRecordWeight = 0;
  showAddRecord = false;
  editingRecordId: number | null = null;
  editRecordWeight = 0;

  constructor(public svc: FitnessService) {}

  ngOnInit(): void {
    this.svc.loadAll().subscribe();
  }

  openLog(): void {
    this.newWorkout = { name: '', duration_minutes: 45, workout_date: new Date().toISOString().split('T')[0], notes: '' };
    this.newExercises = [{ exercise_name: '', sets_count: 3, reps: 10, weight_kg: 0 }];
    this.view = 'log';
  }

  addExerciseRow(): void {
    this.newExercises.push({ exercise_name: '', sets_count: 3, reps: 10, weight_kg: 0 });
  }

  removeExerciseRow(i: number): void {
    this.newExercises.splice(i, 1);
  }

  saveWorkout(): void {
    if (!this.newWorkout.name.trim() || !this.newWorkout.workout_date) return;
    const exercises = this.newExercises.filter(e => e.exercise_name.trim());
    this.svc.addWorkout({ ...this.newWorkout, exercises }).subscribe(() => {
      this.view = 'overview';
      this.svc.loadAll().subscribe();
    });
  }

  deleteWorkout(id: number): void {
    this.svc.deleteWorkout(id).subscribe();
  }

  formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Heute';
    if (d.toDateString() === yesterday.toDateString()) return 'Gestern';
    return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
  }

  startEditDay(day: PlanDay): void {
    this.editingPlanDay = day.day_of_week;
    this.planEditLabel = day.label;
    this.planEditRest = day.is_rest;
  }

  savePlanDay(): void {
    if (this.editingPlanDay === null) return;
    this.svc.updatePlanDay({
      id: 0,
      day_of_week: this.editingPlanDay,
      label: this.planEditRest ? '' : this.planEditLabel.trim(),
      is_rest: this.planEditRest,
    }).subscribe(() => {
      this.editingPlanDay = null;
    });
  }

  cancelEditDay(): void {
    this.editingPlanDay = null;
  }

  saveNewRecord(): void {
    if (!this.newRecordName.trim() || this.newRecordWeight <= 0) return;
    this.svc.addRecord(this.newRecordName.trim(), this.newRecordWeight).subscribe(() => {
      this.newRecordName = '';
      this.newRecordWeight = 0;
      this.showAddRecord = false;
    });
  }

  startEditRecord(record: any): void {
    this.editingRecordId = record.id;
    this.editRecordWeight = record.weight_kg;
  }

  saveEditRecord(record: any): void {
    this.svc.updateRecord({ ...record, weight_kg: this.editRecordWeight }).subscribe(() => {
      this.editingRecordId = null;
    });
  }

  deleteRecord(id: number): void {
    this.svc.deleteRecord(id).subscribe();
  }

  backToOverview(): void {
    this.view = 'overview';
  }
}
