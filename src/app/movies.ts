import { Injectable, signal } from '@angular/core';

export type TitleType = 'film' | 'series';
export type TitleStatus = 'watching' | 'watched' | 'dropped';

export const ALL_GENRES: string[] = [
  'аниме', 'боевик', 'драма', 'комедия', 'криминал',
  'мультфильм', 'триллер', 'ужасы', 'фантастика', 'фэнтези'
];


export interface MediaTitle {
  id: number;
  title: string;
  type: TitleType;
  genres: string[];
  status: TitleStatus;
  isFavorite: boolean;
  season: number;
  episode: number;
  rating: number; // 1–10, 0 = не оценено
}

const STORAGE_KEY = 'kinoteka_titles';

const START_LIST: MediaTitle[] = [
  { id: 1, title: 'Во все тяжкие', type: 'series', genres: ['драма', 'криминал'], status: 'watching', isFavorite: true, season: 3, episode: 5, rating: 0 },
  { id: 2, title: 'Интерстеллар', type: 'film', genres: ['фантастика', 'драма'], status: 'watched', isFavorite: true, season: 0, episode: 0, rating: 10 },
  { id: 3, title: 'Друзья', type: 'series', genres: ['комедия'], status: 'watching', isFavorite: false, season: 7, episode: 12, rating: 0 },
  { id: 4, title: 'Матрица', type: 'film', genres: ['фантастика', 'боевик'], status: 'watched', isFavorite: false, season: 0, episode: 0, rating: 9 },
  { id: 5, title: 'Игра престолов', type: 'series', genres: ['фэнтези', 'драма'], status: 'dropped', isFavorite: false, season: 5, episode: 3, rating: 0 },
  { id: 6, title: 'Ход королевы', type: 'series', genres: ['драма'], status: 'watched', isFavorite: true, season: 0, episode: 0, rating: 9 },
  { id: 7, title: 'Начало', type: 'film', genres: ['фантастика', 'триллер'], status: 'watched', isFavorite: false, season: 0, episode: 0, rating: 8 },
  { id: 8, title: 'Паразиты', type: 'film', genres: ['драма', 'триллер'], status: 'watching', isFavorite: false, season: 0, episode: 0, rating: 0 }
];

@Injectable({
  providedIn: 'root'
})
export class MoviesService {
  private readonly titlesSignal = signal<MediaTitle[]>(this.readStorage());

  readonly titles = this.titlesSignal.asReadonly();

  addTitle(data: Omit<MediaTitle, 'id'>): void {
    const maxId = this.titlesSignal().reduce((max, t) => Math.max(max, t.id), 0);
    this.titlesSignal.update(list => [...list, { id: maxId + 1, ...data }]);
    this.persist();
  }

  updateTitle(item: MediaTitle): void {
    this.titlesSignal.update(list => list.map(t => (t.id === item.id ? item : t)));
    this.persist();
  }

  removeTitle(id: number): void {
    this.titlesSignal.update(list => list.filter(t => t.id !== id));
    this.persist();
  }

  toggleFavorite(id: number): void {
    this.titlesSignal.update(list =>
      list.map(t => (t.id === id ? { ...t, isFavorite: !t.isFavorite } : t))
    );
    this.persist();
  }

  changeEpisode(id: number, delta: number): void {
    this.titlesSignal.update(list =>
      list.map(t => (t.id === id ? { ...t, episode: Math.max(1, t.episode + delta) } : t))
    );
    this.persist();
  }

  setRating(id: number, rating: number): void {
    this.titlesSignal.update(list => list.map(t => (t.id === id ? { ...t, rating } : t)));
    this.persist();
  }

  private persist(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.titlesSignal()));
  }

  private readStorage(): MediaTitle[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      try {
        return JSON.parse(raw) as MediaTitle[];
      } catch {
        return START_LIST;
      }
    }
    return START_LIST;
  }
}
