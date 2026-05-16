import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, MatButtonModule],
  templateUrl: './footer.component.html',
  styleUrls:   ['./footer.component.scss']
})
export class FooterComponent {
  currentYear = new Date().getFullYear();

  links = [
    { label: 'Accueil',   path: '/' },
    { label: 'Catalogue', path: '/products' },
    { label: 'Connexion', path: '/login' },
    { label: 'S\'inscrire', path: '/register' },
  ];
}