import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Booking } from '../models/booking.interface';
import { Seat } from '../models/seat.interface';
import { Showtime } from '../models/showtime.interface';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private bookingSubject = new BehaviorSubject<Booking | null>(null);
  booking$ = this.bookingSubject.asObservable();

  private selectedSeatsSubject = new BehaviorSubject<Seat[]>([]);
  selectedSeats$ = this.selectedSeatsSubject.asObservable();

  constructor() { }

  // Get all bookings from local storage
  getBookings(): Booking[] {
    const bookingsJson = localStorage.getItem('bookings');
    return bookingsJson ? JSON.parse(bookingsJson) : [];
  }

  // Get booked seats for a specific showtime
  getBookedSeats(showtimeId: number): Seat[] {
    const bookings = this.getBookings();
    // Filter bookings for this showtime and flatten the seats array
    return bookings
      .filter(b => b.showtimeId === showtimeId)
      .flatMap(b => b.seats);
  }

  setBooking(booking: Booking) {
    this.bookingSubject.next(booking);
  }

  // Finalize booking and save to local storage
  confirmBooking(booking: Booking) {
    const currentBookings = this.getBookings();
    currentBookings.push(booking);
    localStorage.setItem('bookings', JSON.stringify(currentBookings));
    this.clearBooking();
  }

  updateSelectedSeats(seats: Seat[]) {
    this.selectedSeatsSubject.next(seats);
  }

  clearBooking() {
    this.bookingSubject.next(null);
    this.selectedSeatsSubject.next([]);
  }
}
