import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { TheatreService } from '../../services/theatre.service';
import { MovieService } from '../../services/movie.service';
import { Showtime } from '../../models/showtime.interface';
import { Movie } from '../../models/movie.interface';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-showtime-list',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatTabsModule],
  templateUrl: './showtime-list.component.html',
  styleUrl: './showtime-list.component.css'
})
export class ShowtimeListComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private theatreService = inject(TheatreService);
  private movieService = inject(MovieService);

  showtimes$!: Observable<Showtime[]>;
  movie$!: Observable<Movie | undefined>;

  // Group showtimes by date or theatre if needed. For now, simple list.

  ngOnInit(): void {
    const movieId = Number(this.route.snapshot.paramMap.get('movieId'));

    this.movie$ = this.movieService.getMovieById(movieId);
    this.showtimes$ = this.theatreService.getShowtimes(movieId);
  }
}
