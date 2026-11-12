import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api.config';
import { BehaviorSubject, Observable, tap, forkJoin } from 'rxjs';

const API = `${API_URL}/finance`;

export interface Transaction {
  id: number;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
  transaction_date: string;
}

export interface SavingsGoal {
  id: number;
  name: string;
  target_amount: number;
  current_amount: number;
  icon: string;
}

export const EXPENSE_CATEGORIES = ['Miete', 'Essen', 'Transport', 'Shopping', 'Unterhaltung', 'Abos', 'Gesundheit', 'Bildung', 'Sonstiges'];
export const INCOME_CATEGORIES = ['Gehalt', 'Freelance', 'Geschenke', 'Zinsen', 'Sonstiges'];

@Injectable({ providedIn: 'root' })
export class FinanceService {
  private transactionsSubject = new BehaviorSubject<Transaction[]>([]);
  private savingsSubject = new BehaviorSubject<SavingsGoal[]>([]);

  constructor(private http: HttpClient) {}

  get transactions() { return this.transactionsSubject.value; }
  get savings() { return this.savingsSubject.value; }

  loadMonth(month: string): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${API}/transactions.php?month=${month}`).pipe(
      tap(t => this.transactionsSubject.next(t))
    );
  }

  loadSavings(): Observable<SavingsGoal[]> {
    return this.http.get<SavingsGoal[]>(`${API}/savings.php`).pipe(
      tap(s => this.savingsSubject.next(s))
    );
  }

  addTransaction(t: Omit<Transaction, 'id'>): Observable<any> {
    return this.http.post<any>(`${API}/transactions.php`, t);
  }

  deleteTransaction(id: number): Observable<any> {
    return this.http.delete(`${API}/transactions.php?id=${id}`).pipe(
      tap(() => this.transactionsSubject.next(this.transactions.filter(t => t.id !== id)))
    );
  }

  addSavingsGoal(name: string, target: number, icon: string): Observable<any> {
    return this.http.post<any>(`${API}/savings.php`, { name, target_amount: target, icon });
  }

  updateSavingsAmount(id: number, amount: number): Observable<any> {
    return this.http.put(`${API}/savings.php`, { id, current_amount: amount }).pipe(
      tap(() => this.savingsSubject.next(this.savings.map(s => s.id === id ? { ...s, current_amount: amount } : s)))
    );
  }

  deleteSavingsGoal(id: number): Observable<any> {
    return this.http.delete(`${API}/savings.php?id=${id}`).pipe(
      tap(() => this.savingsSubject.next(this.savings.filter(s => s.id !== id)))
    );
  }

  getTotalIncome(): number {
    return this.transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  }

  getTotalExpenses(): number {
    return this.transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  }

  getBalance(): number {
    return this.getTotalIncome() - this.getTotalExpenses();
  }

  getExpensesByCategory(): { category: string; amount: number }[] {
    const map = new Map<string, number>();
    for (const t of this.transactions.filter(t => t.type === 'expense')) {
      map.set(t.category, (map.get(t.category) || 0) + t.amount);
    }
    return Array.from(map.entries()).map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
  }
}
