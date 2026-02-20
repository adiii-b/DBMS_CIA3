import { Seat } from './seat.interface';

export interface Showtime {
    id: number;
    movieId: number;
    theatreId: number;
    startTime: string; // ISO string
    screen: string;
    seats: Seat[][]; // 2D array for layout
    price: number;
}
