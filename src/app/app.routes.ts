import { Routes } from '@angular/router';
import { MovieListComponent } from './components/movie-list/movie-list.component';
import { MovieDetailComponent } from './components/movie-detail/movie-detail.component';
import { ShowtimeListComponent } from './components/showtime-list/showtime-list.component';
import { SeatSelectionComponent } from './components/seat-selection/seat-selection.component';
import { BookingSummaryComponent } from './components/booking-summary/booking-summary.component';

export const routes: Routes = [
    { path: '', redirectTo: '/movies', pathMatch: 'full' },
    { path: 'movies', component: MovieListComponent },
    { path: 'movie/:id', component: MovieDetailComponent },
    { path: 'book/:movieId/showtime', component: ShowtimeListComponent },
    { path: 'book/:movieId/theatre/:theatreId/showtime/:showtimeId/seats', component: SeatSelectionComponent },
    { path: 'summary', component: BookingSummaryComponent },
    { path: 'theatres', loadComponent: () => import('./components/theatres/theatres.component').then(m => m.TheatresComponent) },
    { path: 'my-bookings', loadComponent: () => import('./components/my-bookings/my-bookings.component').then(m => m.MyBookingsComponent) },
    { path: 'booking-confirmation', loadComponent: () => import('./components/booking-confirmation/booking-confirmation.component').then(m => m.BookingConfirmationComponent) },
    { path: '**', redirectTo: '/movies' }
];
