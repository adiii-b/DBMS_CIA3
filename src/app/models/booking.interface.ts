import { Seat } from './seat.interface';
import { Movie } from './movie.interface';
import { Theatre } from './theatre.interface';

export interface Booking {
    id: string;
    userId: string; // Or guest ID
    movie: Movie;
    theatre: Theatre;
    showtimeId: number;
    seats: Seat[];
    totalAmount: number;
    bookingDate: string;
    status: 'confirmed' | 'cancelled';
}
