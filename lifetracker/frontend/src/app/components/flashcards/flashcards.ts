import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FlashcardService, Deck, Flashcard } from '../../services/flashcard.service';

@Component({
  // Angular 22 nutzt standardmässig OnPush. Eager + zone.js: Die Anzeige aktualisiert sich
  // automatisch, sobald z.B. eine HTTP-Antwort ankommt.
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-flashcards',
  imports: [CommonModule, FormsModule],
  templateUrl: './flashcards.html',
  styleUrl: './flashcards.scss',
})
export class Flashcards implements OnInit {
  view: 'overview' | 'study' | 'add-card' | 'add-deck' | 'manage' = 'overview';

  selectedDeck: Deck | null = null;
  reviewCards: Flashcard[] = [];
  wrongCards: Flashcard[] = [];
  currentCardIndex = 0;
  isFlipped = false;
  seeding = false;

  newCardFront = '';
  newCardBack = '';
  newCardDeckId: number | null = null;

  newDeckName = '';
  newDeckColor = 'linear-gradient(135deg, #6366f1, #818cf8)';

  deckColors = [
    'linear-gradient(135deg, #6366f1, #818cf8)',
    'linear-gradient(135deg, #8b5cf6, #c084fc)',
    'linear-gradient(135deg, #3b82f6, #60a5fa)',
    'linear-gradient(135deg, #10b981, #34d399)',
    'linear-gradient(135deg, #f59e0b, #fbbf24)',
    'linear-gradient(135deg, #ef4444, #f87171)',
  ];

  constructor(public svc: FlashcardService) {}

  ngOnInit(): void {
    this.svc.loadDecks().subscribe();
  }

  get currentCard(): Flashcard | null {
    return this.reviewCards[this.currentCardIndex] ?? null;
  }

  get progress(): number {
    if (this.reviewCards.length === 0) return 0;
    return Math.round((this.currentCardIndex / this.reviewCards.length) * 100);
  }

  startStudy(deck: Deck): void {
    this.selectedDeck = deck;
    this.reviewCards = this.svc.getCardsForReview(deck.id);
    this.wrongCards = [];
    this.currentCardIndex = 0;
    this.isFlipped = false;
    this.view = 'study';
  }

  startStudyAll(): void {
    this.selectedDeck = null;
    this.reviewCards = this.svc.getAllCardsForReview();
    this.wrongCards = [];
    this.currentCardIndex = 0;
    this.isFlipped = false;
    this.view = 'study';
  }

  flipCard(): void {
    this.isFlipped = !this.isFlipped;
  }

  rateCard(result: 'wrong' | 'okay' | 'correct'): void {
    if (!this.currentCard) return;
    if (result === 'wrong') {
      this.wrongCards.push(this.currentCard);
    }
    this.svc.reviewCard(this.currentCard.id, result).subscribe(() => {
      this.isFlipped = false;
      this.currentCardIndex++;
    });
  }

  retryWrongCards(): void {
    this.reviewCards = [...this.wrongCards];
    this.wrongCards = [];
    this.currentCardIndex = 0;
    this.isFlipped = false;
  }

  openAddCard(deckId?: number): void {
    this.newCardFront = '';
    this.newCardBack = '';
    this.newCardDeckId = deckId ?? this.svc.decks[0]?.id ?? null;
    this.view = 'add-card';
  }

  saveCard(): void {
    if (!this.newCardDeckId || !this.newCardFront.trim() || !this.newCardBack.trim()) return;
    this.svc.addCard(this.newCardDeckId, this.newCardFront.trim(), this.newCardBack.trim()).subscribe(() => {
      this.newCardFront = '';
      this.newCardBack = '';
    });
  }

  openAddDeck(): void {
    this.newDeckName = '';
    this.newDeckColor = this.deckColors[0];
    this.view = 'add-deck';
  }

  saveDeck(): void {
    if (!this.newDeckName.trim()) return;
    this.svc.addDeck(this.newDeckName.trim(), this.newDeckColor).subscribe(() => {
      this.view = 'overview';
    });
  }

  openManage(deck: Deck): void {
    this.selectedDeck = deck;
    this.view = 'manage';
  }

  deleteCard(cardId: number): void {
    if (!this.selectedDeck) return;
    this.svc.deleteCard(this.selectedDeck.id, cardId).subscribe();
  }

  deleteDeck(deckId: number): void {
    this.svc.deleteDeck(deckId).subscribe(() => {
      this.view = 'overview';
    });
  }

  seedDecks(): void {
    this.seeding = true;
    this.svc.seedExampleDecks().subscribe(() => {
      this.seeding = false;
    });
  }

  backToOverview(): void {
    this.view = 'overview';
    this.isFlipped = false;
  }
}
