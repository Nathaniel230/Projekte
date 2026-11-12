import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api.config';
import { BehaviorSubject, Observable, tap, catchError, of, map } from 'rxjs';
import { User } from '../models/user.model';

const API = `${API_URL}/auth`;

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {}

  get currentUser(): User | null {
    return this.userSubject.value;
  }

  get isLoggedIn(): boolean {
    return this.userSubject.value !== null;
  }

  register(username: string, email: string, password: string): Observable<any> {
    return this.http.post(`${API}/register.php`, { username, email, password }).pipe(
      tap((res: any) => this.userSubject.next(res.user))
    );
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${API}/login.php`, { email, password }).pipe(
      tap((res: any) => this.userSubject.next(res.user))
    );
  }

  logout(): Observable<any> {
    return this.http.post(`${API}/logout.php`, {}).pipe(
      tap(() => this.userSubject.next(null))
    );
  }

  checkSession(): Observable<boolean> {
    return this.http.get<any>(`${API}/me.php`).pipe(
      map(res => {
        if (res?.user) {
          this.userSubject.next(res.user);
          return true;
        }
        return false;
      }),
      catchError(() => of(false))
    );
  }

  refreshLevel(): void {
    this.http.get<any>(`${API}/me.php`).pipe(
      catchError(() => of(null))
    ).subscribe(res => {
      if (res?.user) this.userSubject.next(res.user);
    });
  }
}
