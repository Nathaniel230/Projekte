export interface Flashcard {
  id: number;
  deckId: number;
  front: string;
  back: string;
  difficulty: 'new' | 'easy' | 'okay' | 'hard';
  nextReview: Date;
  timesReviewed: number;
}

export interface Deck {
  id: number;
  name: string;
  color: string;
  cards: Flashcard[];
}
