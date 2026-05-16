import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-rating-stars',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="stars" [class.interactive]="interactive">
      <mat-icon *ngFor="let s of [1,2,3,4,5]"
                [class.filled]="s <= (hovered || value)"
                [class.hovered]="interactive && s <= hovered"
                (mouseenter)="interactive && (hovered = s)"
                (mouseleave)="interactive && (hovered = 0)"
                (click)="interactive && select(s)">
        {{ s <= (hovered || value) ? 'star' : 'star_border' }}
      </mat-icon>
    </div>
  `,
  styles: [`
    .stars {
      display: flex; gap: 2px;
      mat-icon {
        font-size: 1.25rem; width: 1.25rem; height: 1.25rem;
        color: var(--border); cursor: default;
        transition: color .15s ease, transform .15s;
        &.filled  { color: #ffa000; }
        &.hovered { transform: scale(1.2); }
      }
      &.interactive mat-icon { cursor: pointer; }
    }
  `]
})
export class RatingStarsComponent {
  @Input()  value       = 0;
  @Input()  interactive = false;
  @Output() rated       = new EventEmitter<number>();

  hovered = 0;

  select(n: number): void {
    this.rated.emit(n);
  }
}