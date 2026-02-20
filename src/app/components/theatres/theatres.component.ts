import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TheatreService } from '../../services/theatre.service';
import { Theatre } from '../../models/theatre.interface';
import { Observable } from 'rxjs';

@Component({
    selector: 'app-theatres',
    standalone: true,
    imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
    templateUrl: './theatres.component.html',
    styleUrl: './theatres.component.css'
})
export class TheatresComponent implements OnInit {
    private theatreService = inject(TheatreService);
    theatres$!: Observable<Theatre[]>;

    ngOnInit(): void {
        this.theatres$ = this.theatreService.getTheatres();
    }
}
