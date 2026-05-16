import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule,
    MatToolbarModule, MatButtonModule, MatIconModule,
    MatMenuModule, MatBadgeModule, MatDividerModule, MatTooltipModule
  ],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit, OnDestroy {
  menuOpen = false;
  cartCount = 0;
  userInitial = '';
  userName = '';
  userEmail = '';
  userRole = '';
  showSearch = false;
  searchQuery = '';

  private subs = new Subscription();

  constructor(
    public auth: AuthService,
    public cartService: CartService,
    public theme: ThemeService
  ) {}

  ngOnInit(): void {
    // Écouter les changements du panier
    this.subs.add(
      this.cartService.cartCount$.subscribe(c => this.cartCount = c)
    );

    // Écouter les changements d'auth
    this.subs.add(
      this.auth.currentUser$.subscribe(user => {
        if (user) {
          this.userInitial = user.prenom?.charAt(0)?.toUpperCase() ?? '?';
          this.userName    = `${user.prenom} ${user.nom}`;
          this.userEmail   = user.email;
          this.userRole    = user.role;
        } else {
          this.userInitial = '';
          this.userName    = '';
          this.userEmail   = '';
          this.userRole    = '';
        }
      })
    );
  }

  toggle()    { this.menuOpen = !this.menuOpen; }
  closeMenu() { this.menuOpen = false; }
  search()    { 
    if (this.searchQuery.trim()) {
      // TODO: Implement search functionality
      console.log('Searching for:', this.searchQuery);
      this.showSearch = false;
      this.searchQuery = '';
    }
  }

  ngOnDestroy(): void { this.subs.unsubscribe(); }
}