import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api.config';
import { BehaviorSubject, Observable, tap, forkJoin } from 'rxjs';

const API = `${API_URL}/fitness`;

export interface WorkoutExercise {
  id?: number;
  exercise_name: string;
  sets_count: number;
  reps: number;
  weight_kg: number;
}

export interface Workout {
  id: number;
  name: string;
  duration_minutes: number;
  workout_date: string;
  notes: string;
  exercises: WorkoutExercise[];
}

export interface PersonalRecord {
  id: number;
  exercise_name: string;
  weight_kg: number;
  record_date: string;
}

export interface PlanDay {
  id: number;
  day_of_week: number;
  label: string;
  is_rest: boolean;
}

const DAY_NAMES = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

@Injectable({ providedIn: 'root' })
export class FitnessService {
  private workoutsSubject = new BehaviorSubject<Workout[]>([]);
  private recordsSubject = new BehaviorSubject<PersonalRecord[]>([]);
  private planSubject = new BehaviorSubject<PlanDay[]>([]);

  constructor(private http: HttpClient) {}

  get workouts() { return this.workoutsSubject.value; }
  get records() { return this.recordsSubject.value; }
  get plan() { return this.planSubject.value; }

  loadAll(): Observable<any> {
    return forkJoin({
      workouts: this.http.get<Workout[]>(`${API}/workouts.php`),
      records: this.http.get<PersonalRecord[]>(`${API}/records.php`),
      plan: this.http.get<PlanDay[]>(`${API}/plan.php`),
    }).pipe(
      tap(({ workouts, records, plan }) => {
        this.workoutsSubject.next(workouts);
        this.recordsSubject.next(records);
        this.planSubject.next(plan);
      })
    );
  }

  addWorkout(data: { name: string; duration_minutes: number; workout_date: string; notes: string; exercises: WorkoutExercise[] }): Observable<any> {
    return this.http.post<any>(`${API}/workouts.php`, data).pipe(
      tap(() => {
        this.http.get<Workout[]>(`${API}/workouts.php`)
          .subscribe(w => this.workoutsSubject.next(w));
      })
    );
  }

  deleteWorkout(id: number): Observable<any> {
    return this.http.delete(`${API}/workouts.php?id=${id}`).pipe(
      tap(() => this.workoutsSubject.next(this.workouts.filter(w => w.id !== id)))
    );
  }

  addRecord(exercise_name: string, weight_kg: number): Observable<any> {
    return this.http.post<any>(`${API}/records.php`, { exercise_name, weight_kg }).pipe(
      tap(res => {
        this.recordsSubject.next([...this.records, { id: res.id, exercise_name, weight_kg, record_date: new Date().toISOString().split('T')[0] }]);
      })
    );
  }

  updateRecord(record: PersonalRecord): Observable<any> {
    return this.http.put(`${API}/records.php`, record).pipe(
      tap(() => {
        this.recordsSubject.next(this.records.map(r => r.id === record.id ? record : r));
      })
    );
  }

  deleteRecord(id: number): Observable<any> {
    return this.http.delete(`${API}/records.php?id=${id}`).pipe(
      tap(() => this.recordsSubject.next(this.records.filter(r => r.id !== id)))
    );
  }

  updatePlanDay(day: PlanDay): Observable<any> {
    return this.http.put(`${API}/plan.php`, day).pipe(
      tap(() => {
        this.planSubject.next(this.plan.map(p => p.day_of_week === day.day_of_week ? { ...p, ...day } : p));
      })
    );
  }

  getDayName(day: number): string {
    return DAY_NAMES[day] ?? '';
  }

  getWorkoutsThisMonth(): number {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    return this.workouts.filter(w => {
      const d = new Date(w.workout_date);
      return d.getMonth() === month && d.getFullYear() === year;
    }).length;
  }

  getTrainingTimeThisMonth(): number {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    return this.workouts
      .filter(w => {
        const d = new Date(w.workout_date);
        return d.getMonth() === month && d.getFullYear() === year;
      })
      .reduce((sum, w) => sum + w.duration_minutes, 0);
  }

  getMissedDays(): number {
    const now = new Date();
    const today = now.getDay();
    const jsToMon = (d: number) => (d + 6) % 7; // JS: 0=Sun → 0=Mon

    let missed = 0;
    for (const p of this.plan) {
      if (p.is_rest || p.label.trim() === '') continue;
      if (p.day_of_week > jsToMon(today)) continue;

      const monday = new Date(now);
      monday.setDate(now.getDate() - jsToMon(today));
      const targetDate = new Date(monday);
      targetDate.setDate(monday.getDate() + p.day_of_week);
      const dateStr = targetDate.toISOString().split('T')[0];

      if (dateStr === now.toISOString().split('T')[0]) continue;

      const hasWorkout = this.workouts.some(w => w.workout_date === dateStr);
      if (!hasWorkout) missed++;
    }
    return missed;
  }
}
