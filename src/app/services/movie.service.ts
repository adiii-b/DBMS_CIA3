import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Movie } from '../models/movie.interface';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class MovieService {
  private http = inject(HttpClient);
  private dataUrl = 'assets/data/movies.json';

  getMovies(): Observable<Movie[]> {
    return this.http.get<Movie[]>(this.dataUrl);
  }

  getMovieById(id: number): Observable<Movie | undefined> {
    return this.getMovies().pipe(
      map(movies => movies.find(movie => movie.id === id))
    );
  }
}
