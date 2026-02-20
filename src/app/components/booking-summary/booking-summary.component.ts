import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-booking-summary',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './booking-summary.component.html',
  styleUrl: './booking-summary.component.css'
})
export class BookingSummaryComponent {
  private bookingService = inject(BookingService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  booking$ = this.bookingService.booking$;
  isProcessing = false;

  paymentForm: FormGroup = this.fb.group({
    cardholderName: ['', Validators.required],
    cardNumber: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]]
  });

  processPayment() {
    if (this.paymentForm.valid) {
      this.isProcessing = true;

      // Simulate API call
      setTimeout(() => {
        this.isProcessing = false;

        // Save booking to persistence
        this.bookingService.booking$.subscribe(booking => {
          if (booking) {
            this.bookingService.confirmBooking(booking);
            this.router.navigate(['/booking-confirmation']);
          }
        }).unsubscribe();

      }, 1500);
    } else {
      this.paymentForm.markAllAsTouched();
    }
  }

  cancelBooking() {
    this.bookingService.clearBooking();
    this.router.navigate(['/movies']);
  }
}
