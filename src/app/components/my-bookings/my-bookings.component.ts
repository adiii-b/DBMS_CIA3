import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { BookingService } from '../../services/booking.service';
import { Booking } from '../../models/booking.interface';

@Component({
    selector: 'app-my-bookings',
    standalone: true,
    imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, RouterLink],
    templateUrl: './my-bookings.component.html',
    styleUrl: './my-bookings.component.css'
})
export class MyBookingsComponent implements OnInit {
    private bookingService = inject(BookingService);
    bookings: Booking[] = [];

    ngOnInit(): void {
        this.bookings = this.bookingService.getBookings().reverse(); // Show newest first
    }
}
