import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule],
  template: `
    <div class="not-found">
      <div class="nf-content">
        <div class="nf-icon">
          <mat-icon>search_off</mat-icon>
        </div>
        <h1>404</h1>
        <h2>Page introuvable</h2>
        <p>La page que vous cherchez n'existe pas ou a été déplacée.</p>
        <div class="nf-actions">
          <a mat-raised-button color="primary" routerLink="/">
            <mat-icon>home</mat-icon> Retour à l'accueil
          </a>
          <a mat-stroked-button routerLink="/products">
            <mat-icon>storefront</mat-icon> Voir le catalogue
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .not-found {
      min-height: calc(100vh - 64px);
      display: flex; align-items: center;
      justify-content: center; padding: 2rem;
      background: var(--bg);
    }
    .nf-content {
      text-align: center; max-width: 480px;
    }
    .nf-icon {
      width: 100px; height: 100px; border-radius: 50%;
      background: var(--bg2); display: flex;
      align-items: center; justify-content: center;
      margin: 0 auto 1.5rem;
      mat-icon { font-size: 3rem; color: var(--primary);
                 width: 3rem; height: 3rem; }
    }
    h1 { font-size: 5rem; font-weight: 900; color: var(--primary);
         line-height: 1; margin: 0; }
    h2 { font-size: 1.5rem; font-weight: 700; margin: .5rem 0; }
    p  { color: var(--text-secondary); margin-bottom: 2rem; }
    .nf-actions { display: flex; gap: 1rem;
                  justify-content: center; flex-wrap: wrap;
                  a { border-radius: 50px !important; } }
  `]
})
export class NotFoundComponent {}