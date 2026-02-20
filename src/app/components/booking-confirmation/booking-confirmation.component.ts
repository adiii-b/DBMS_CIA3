import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-booking-confirmation',
    standalone: true,
    imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule],
    templateUrl: './booking-confirmation.component.html',
    styleUrl: './booking-confirmation.component.css'
})
export class BookingConfirmationComponent { }
