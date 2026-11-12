import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api.config';
import { BehaviorSubject, Observable, tap, switchMap } from 'rxjs';

const API = `${API_URL}/flashcards`;

export interface Flashcard {
  id: number;
  deck_id: number;
  front: string;
  back: string;
  difficulty: string;
  next_review: string;
  times_reviewed: number;
}

export interface Deck {
  id: number;
  name: string;
  color: string;
  cards: Flashcard[];
}

@Injectable({
  providedIn: 'root'
})
export class FlashcardService {
  private decksSubject = new BehaviorSubject<Deck[]>([]);
  decks$ = this.decksSubject.asObservable();

  constructor(private http: HttpClient) {}

  get decks(): Deck[] {
    return this.decksSubject.value;
  }

  loadDecks(): Observable<Deck[]> {
    return this.http.get<Deck[]>(`${API}/decks.php`).pipe(
      tap(decks => this.decksSubject.next(decks))
    );
  }

  addDeck(name: string, color: string): Observable<Deck> {
    return this.http.post<Deck>(`${API}/decks.php`, { name, color }).pipe(
      tap(deck => {
        deck.cards = [];
        this.decksSubject.next([...this.decks, deck]);
      })
    );
  }

  deleteDeck(id: number): Observable<any> {
    return this.http.delete(`${API}/decks.php?id=${id}`).pipe(
      tap(() => this.decksSubject.next(this.decks.filter(d => d.id !== id)))
    );
  }

  addCard(deckId: number, front: string, back: string): Observable<Flashcard> {
    return this.http.post<Flashcard>(`${API}/cards.php`, { deck_id: deckId, front, back }).pipe(
      tap(card => {
        const decks = this.decks.map(d => {
          if (d.id === deckId) {
            return { ...d, cards: [...d.cards, card] };
          }
          return d;
        });
        this.decksSubject.next(decks);
      })
    );
  }

  reviewCard(cardId: number, result: 'wrong' | 'okay' | 'correct'): Observable<any> {
    return this.http.put(`${API}/cards.php`, { id: cardId, result });
  }

  deleteCard(deckId: number, cardId: number): Observable<any> {
    return this.http.delete(`${API}/cards.php?id=${cardId}`).pipe(
      tap(() => {
        const decks = this.decks.map(d => {
          if (d.id === deckId) {
            return { ...d, cards: d.cards.filter(c => c.id !== cardId) };
          }
          return d;
        });
        this.decksSubject.next(decks);
      })
    );
  }

  getCardsForReview(deckId: number): Flashcard[] {
    const deck = this.decks.find(d => d.id === deckId);
    if (!deck) return [];
    const now = new Date();
    return deck.cards.filter(c => new Date(c.next_review) <= now);
  }

  getAllCardsForReview(): Flashcard[] {
    const now = new Date();
    return this.decks.flatMap(d => d.cards.filter(c => new Date(c.next_review) <= now));
  }

  getTotalCards(): number {
    return this.decks.reduce((sum, d) => sum + d.cards.length, 0);
  }

  getReviewedToday(): number {
    return this.decks.flatMap(d => d.cards).filter(c => c.times_reviewed > 0).length;
  }

  getSuccessRate(): number {
    const cards = this.decks.flatMap(d => d.cards).filter(c => c.times_reviewed > 0);
    if (cards.length === 0) return 0;
    const easy = cards.filter(c => c.difficulty === 'easy').length;
    return Math.round((easy / cards.length) * 100);
  }

  getDeckProgress(deck: Deck): number {
    if (deck.cards.length === 0) return 0;
    const reviewed = deck.cards.filter(c => c.times_reviewed > 0).length;
    return Math.round((reviewed / deck.cards.length) * 100);
  }

  seedExampleDecks(): Observable<Deck[]> {
    return this.http.post<any>(`${API}/seed.php`, {}).pipe(
      switchMap(() => this.loadDecks())
    );
  }
}
