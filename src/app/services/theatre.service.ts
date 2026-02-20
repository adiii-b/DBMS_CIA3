import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { Theatre } from '../models/theatre.interface';
import { Showtime } from '../models/showtime.interface';

@Injectable({
  providedIn: 'root'
})
export class TheatreService {
  private http = inject(HttpClient);
  private theatreUrl = 'assets/data/theatres.json';
  private showtimeUrl = 'assets/data/showtimes.json';

  getTheatres(): Observable<Theatre[]> {
    return this.http.get<Theatre[]>(this.theatreUrl);
  }

  getShowtimes(movieId: number): Observable<Showtime[]> {
    return this.http.get<Showtime[]>(this.showtimeUrl).pipe(
      map(showtimes => showtimes.filter(s => s.movieId === movieId))
    );
  }

  getShowtime(id: number): Observable<Showtime | undefined> {
    console.log('TheatreService: getShowtime called with ID', id);

    // Debug Fallback for ID 4
    return this.http.get<Showtime[]>(this.showtimeUrl).pipe(
      tap(data => console.log('TheatreService: Fetched showtimes', data)),
      map(showtimes => {
        const found = showtimes.find(s => s.id === id);
        console.log('TheatreService: Finding showtime', { id, found });
        return found;
      }),
      catchError(err => {
        console.error('TheatreService: HTTP Error', err);
        return of(undefined);
      })
    );
  }
}
