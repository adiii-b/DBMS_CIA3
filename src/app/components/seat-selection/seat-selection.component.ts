import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BookingService } from '../../services/booking.service';
import { TheatreService } from '../../services/theatre.service';
import { MovieService } from '../../services/movie.service';
import { Seat } from '../../models/seat.interface';
import { Showtime } from '../../models/showtime.interface';
import { Movie } from '../../models/movie.interface';
import { Theatre } from '../../models/theatre.interface';
import { Booking } from '../../models/booking.interface';
import { Observable, combineLatest, of, forkJoin } from 'rxjs';
import { switchMap, map, tap, timeout, catchError, finalize } from 'rxjs/operators';

@Component({
  selector: 'app-seat-selection',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, MatSnackBarModule],
  templateUrl: './seat-selection.component.html',
  styleUrl: './seat-selection.component.css'
})
export class SeatSelectionComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private bookingService = inject(BookingService);
  private theatreService = inject(TheatreService);
  private movieService = inject(MovieService);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);


  showtime: Showtime | undefined;
  movie: Movie | undefined;

  rows: string[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  seatsPerRow: number = 8;
  seatLayout: Seat[][] = [];
  selectedSeats: Seat[] = [];

  totalPrice: number = 0;

  // Debugging
  debugShowtimeId: number = 0;
  debugMovieId: number = 0;
  isLoading = true;
  errorMessage = '';

  private fallbackTimer: any;

  ngOnInit(): void {
    // Subscribe to route params to handle navigation changes (Angular component reuse)
    this.route.paramMap.subscribe(params => {
      // 1. Reset State
      this.resetState();

      // 2. Get new IDs
      this.debugShowtimeId = Number(params.get('showtimeId'));
      this.debugMovieId = Number(params.get('movieId'));

      console.log('SeatSelection: Route changed', { showtimeId: this.debugShowtimeId, movieId: this.debugMovieId });

      // 3. Load Data
      this.loadData();
    });
  }

  resetState() {
    this.showtime = undefined;
    this.movie = undefined;
    this.seatLayout = [];
    this.selectedSeats = [];
    this.totalPrice = 0;
    this.isLoading = true;
    this.errorMessage = '';
    if (this.fallbackTimer) clearTimeout(this.fallbackTimer);
  }

  loadData() {
    console.log('SeatSelection: Init', { showtimeId: this.debugShowtimeId, movieId: this.debugMovieId });

    // Use forkJoin to load both in parallel and handle completion together
    forkJoin({
      movie: this.movieService.getMovieById(this.debugMovieId).pipe(
        timeout(3000),
        catchError(err => {
          console.error('SeatSelection: Error loading movie', err);
          return of(undefined);
        })
      ),
      showtime: this.theatreService.getShowtime(this.debugShowtimeId).pipe(
        timeout(3000),
        catchError(err => {
          console.error('SeatSelection: Error loading showtime', err);
          return of(undefined);
        })
      )
    }).pipe(
      finalize(() => {
        // Only set loading false if we successfully got data or handled it. 
        // We leave it true if we are waiting for nuclear fallback (though finalize runs after observable completes)
        this.cdr.detectChanges();
      })
    ).subscribe(({ movie, showtime }) => {

      // Handle Movie
      if (movie) {
        this.movie = movie;
        console.log('SeatSelection: Movie loaded', movie);
      } else {
        console.warn('SeatSelection: Movie missing, creating fallback');
        this.movie = {
          id: this.debugMovieId || 1,
          title: "Fallback Movie",
          description: "Description unavailable",
          rating: 0,
          duration: "2h 00m",
          genre: ["N/A"],
          posterUrl: "https://via.placeholder.com/300x450",
          backdropUrl: "",
          cast: [],
          releaseDate: "",
          language: "English"
        };
      }

      // Handle Showtime
      if (showtime) {
        this.showtime = showtime;
        console.log('SeatSelection: Showtime loaded', showtime);
      } else {
        console.warn('SeatSelection: Showtime missing, using fallback');
        this.showtime = this.createFallbackShowtime();
      }

      this.isLoading = false;
      // Generate Layout
      this.generateSeatLayout(this.showtime?.price || 300, this.showtime?.id || this.debugShowtimeId);
    });

    // NUCLEAR FALLBACK: Force load after 1 second if still loading
    this.fallbackTimer = setTimeout(() => {
      if (this.isLoading) {
        console.warn('SeatSelection: NUCLEAR TIMEOUT - Forcing Fallback Data');

        if (!this.movie) {
          this.movie = {
            id: this.debugMovieId || 1,
            title: "Forced Fallback Movie",
            description: "Description unavailable",
            rating: 0,
            duration: "2h 00m",
            genre: ["N/A"],
            posterUrl: "https://via.placeholder.com/300x450",
            backdropUrl: "",
            cast: [],
            releaseDate: "",
            language: "English"
          };
        }

        if (!this.showtime) {
          this.showtime = this.createFallbackShowtime();
        }

        this.isLoading = false;
        this.generateSeatLayout(this.showtime.price, this.showtime.id);
        this.errorMessage = "Forced by Timeout (API Slow/Failed)";
      }
    }, 1000);
  }

  createFallbackShowtime(): Showtime {
    return {
      id: this.debugShowtimeId || 999,
      movieId: this.debugMovieId || 1,
      theatreId: 1,
      startTime: new Date().toISOString(),
      screen: "Screen 1 (Fallback)",
      price: 350,
      seats: []
    };
  }

  generateSeatLayout(basePrice: number, showtimeId: number) {
    try {
      console.log('SeatSelection: Generating layout', { basePrice, showtimeId });

      let bookedSeats: Seat[] = [];
      try {
        bookedSeats = this.bookingService.getBookedSeats(showtimeId);
      } catch (e) {
        console.error('SeatSelection: Error getting booked seats', e);
        this.errorMessage = 'Error reading bookings: ' + e;
      }

      console.log('SeatSelection: Booked seats', bookedSeats);

      this.seatLayout = this.rows.map(row => {
        return Array.from({ length: this.seatsPerRow }, (_, i) => {
          const seatNumber = i + 1;
          const isBooked = bookedSeats.some(s => s.row === row && s.number === seatNumber);

          return {
            row,
            number: seatNumber,
            status: isBooked ? 'booked' : 'available',
            type: row === 'H' ? 'premium' : 'standard',
            price: row === 'H' ? basePrice + 100 : basePrice
          };
        });
      });
      console.log('SeatSelection: Layout generated', this.seatLayout);
    } catch (err: any) {
      console.error('SeatSelection: Critical Error generating layout', err);
      this.errorMessage = 'Layout Error: ' + err.message;
    }
  }

  toggleSeat(seat: Seat) {
    if (seat.status === 'booked') return;

    if (seat.status === 'selected') {
      seat.status = 'available';
      this.selectedSeats = this.selectedSeats.filter(s => s !== seat);
    } else {
      seat.status = 'selected';
      this.selectedSeats.push(seat);
    }

    this.calculateTotal();
  }

  calculateTotal() {
    this.totalPrice = this.selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
  }

  proceedToBooking() {
    if (this.selectedSeats.length === 0) {
      this.snackBar.open('Please select at least one seat', 'Close', { duration: 3000 });
      return;
    }

    if (this.movie && this.showtime) {
      const booking: Booking = {
        id: Math.random().toString(36).substr(2, 9),
        userId: 'guest-user',
        movie: this.movie,
        theatre: { id: this.showtime.theatreId, name: 'Mock Theatre', location: 'Mock Location', facilities: [], image: '' } as Theatre, // Simplified
        showtimeId: this.showtime.id,
        seats: this.selectedSeats,
        totalAmount: this.totalPrice,
        bookingDate: new Date().toISOString(),
        status: 'confirmed'
      };

      this.bookingService.setBooking(booking);
      this.router.navigate(['/summary']);
    } else {
      console.error('Proceed failed: Missing data', { movie: this.movie, showtime: this.showtime });
      this.snackBar.open('Error: Movie or Showtime data not loaded properly. Please refresh.', 'Close', { duration: 5000 });
    }
  }

  getSelectedSeatsString(): string {
    return this.selectedSeats.map(s => `${s.row}${s.number}`).join(', ');
  }

  forceRetry() {
    console.warn('SeatSelection: Force Retry Triggered');
    this.resetState();
    this.loadData();
  }
}
