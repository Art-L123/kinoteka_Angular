import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth';
import { MediaTitle, MoviesService, ALL_GENRES, TitleStatus, TitleType } from '../movies';

@Component({
  selector: 'app-profile',
  imports: [],
  templateUrl: './profile.html'
})
export class Profile {
  private auth = inject(AuthService);
  private router = inject(Router);
  private movies = inject(MoviesService);

  readonly all = this.movies.titles;

  readonly search = signal('');
  readonly genreFilter = signal('все');
  readonly onlyFavorite = signal(false);
  readonly sortAlpha = signal(false);

  readonly isFormOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly formTitle = signal('');
  readonly formType = signal<TitleType>('film');
  readonly formGenres = signal('');
  readonly formStatus = signal<TitleStatus>('watching');
  readonly formSeason = signal(1);
  readonly formEpisode = signal(1);
  readonly formRating = signal(0);

  readonly genres = ALL_GENRES;

  readonly filtered = computed(() => {
    let list = this.all().filter(item => {
      const bySearch = item.title.toLowerCase().includes(this.search().trim().toLowerCase());
      const byGenre = this.genreFilter() === 'все' || item.genres.includes(this.genreFilter());
      const byFavorite = !this.onlyFavorite() || item.isFavorite;
      return bySearch && byGenre && byFavorite;
    });
    if (this.sortAlpha()) {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    }
    return list;
  });

  readonly stats = computed(() => ({
    total: this.all().length,
    watching: this.all().filter(t => t.status === 'watching').length,
    favorites: this.all().filter(t => t.isFavorite).length
  }));

  statusText(status: TitleStatus): string {
    const map: Record<TitleStatus, string> = {
      watching: 'Смотрю',
      watched: 'Посмотрел',
      dropped: 'Брошено'
    };
    return map[status];
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  startAdd(): void {
    this.editingId.set(null);
    this.formTitle.set('');
    this.formType.set('film');
    this.formGenres.set('');
    this.formStatus.set('watching');
    this.formSeason.set(1);
    this.formEpisode.set(1);
    this.formRating.set(0);
    this.isFormOpen.set(true);
  }

  startEdit(item: MediaTitle): void {
    this.editingId.set(item.id);
    this.formTitle.set(item.title);
    this.formType.set(item.type);
    this.formGenres.set(item.genres.join(', '));
    this.formStatus.set(item.status);
    this.formSeason.set(item.season);
    this.formEpisode.set(item.episode);
    this.formRating.set(item.rating);
    this.isFormOpen.set(true);
  }

  closeForm(): void {
    this.isFormOpen.set(false);
  }

  saveForm(): void {
    const title = this.formTitle().trim();
    if (!title) {
      alert('Введите название!');
      return;
    }
    const genres = this.formGenres()
      .split(',')
      .map(g => g.trim())
      .filter(g => g.length > 0);
    const data: Omit<MediaTitle, 'id'> = {
      title,
      type: this.formType(),
      genres,
      status: this.formStatus(),
      isFavorite: false,
      season: this.formType() === 'series' ? this.formSeason() : 0,
      episode: this.formType() === 'series' ? this.formEpisode() : 0,
      rating: this.formStatus() === 'watched' ? this.formRating() : 0
    };
    const id = this.editingId();
    if (id === null) {
      this.movies.addTitle(data);
    } else {
      const favorite = this.all().find(t => t.id === id)?.isFavorite ?? false;
      this.movies.updateTitle({ id, ...data, isFavorite: favorite });
    }
    this.closeForm();
  }

  remove(item: MediaTitle): void {
    if (confirm('Точно удалить «' + item.title + '»?')) {
      this.movies.removeTitle(item.id);
    }
  }

  toggleFavorite(item: MediaTitle): void {
    this.movies.toggleFavorite(item.id);
  }

  changeEpisode(item: MediaTitle, delta: number): void {
    this.movies.changeEpisode(item.id, delta);
  }

  setRating(item: MediaTitle, rating: number): void {
    this.movies.setRating(item.id, rating);
  }
}
