import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api.config';
import { BehaviorSubject, Observable, tap } from 'rxjs';

const API = `${API_URL}/skills`;

export interface SkillCategory {
  id: number;
  name: string;
  icon: string;
  color: string;
  total: number;
  completed: number;
}

export interface Skill {
  id: number;
  name: string;
  completed: boolean;
}

@Injectable({ providedIn: 'root' })
export class SkillService {
  private categoriesSubject = new BehaviorSubject<SkillCategory[]>([]);
  private skillsSubject = new BehaviorSubject<Skill[]>([]);

  constructor(private http: HttpClient) {}

  get categories() { return this.categoriesSubject.value; }
  get skills() { return this.skillsSubject.value; }

  loadCategories(): Observable<SkillCategory[]> {
    return this.http.get<SkillCategory[]>(`${API}/categories.php`).pipe(
      tap(cats => this.categoriesSubject.next(cats))
    );
  }

  loadSkills(categoryId: number): Observable<Skill[]> {
    return this.http.get<Skill[]>(`${API}/skills.php?category_id=${categoryId}`).pipe(
      tap(skills => this.skillsSubject.next(skills))
    );
  }

  toggleSkill(skillId: number): Observable<{ completed: boolean }> {
    return this.http.post<{ completed: boolean }>(`${API}/skills.php`, { skill_id: skillId }).pipe(
      tap(res => {
        this.skillsSubject.next(this.skills.map(s => s.id === skillId ? { ...s, completed: res.completed } : s));
        this.categoriesSubject.next(this.categories.map(c => {
          const delta = res.completed ? 1 : -1;
          const skillInCat = this.skills.find(s => s.id === skillId);
          if (skillInCat) return { ...c, completed: c.completed + delta };
          return c;
        }));
      })
    );
  }

  getTotalCompleted(): number {
    return this.categories.reduce((sum, c) => sum + c.completed, 0);
  }

  getTotalSkills(): number {
    return this.categories.reduce((sum, c) => sum + c.total, 0);
  }
}
