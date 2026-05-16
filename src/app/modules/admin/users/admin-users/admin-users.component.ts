import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule,
    MatFormFieldModule, MatInputModule
  ],
  templateUrl: './admin-users.component.html',
  styleUrls: ['./admin-users.component.scss']
})
export class AdminUsersComponent implements OnInit {
  users:    any[] = [];
  filtered: any[] = [];
  loading   = true;
  search    = '';

  constructor(
    private http:  HttpClient,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.http.get<any[]>('http://localhost:8081/api/users/admin/all')
      .subscribe({
        next: u => {
          this.users    = u;
          this.filtered = u;
          this.loading  = false;
        },
        error: () => this.loading = false
      });
  }

  onSearch(): void {
    const q = this.search.toLowerCase();
    this.filtered = this.users.filter(u =>
      u.prenom?.toLowerCase().includes(q) ||
      u.nom?.toLowerCase().includes(q)    ||
      u.email?.toLowerCase().includes(q)  ||
      u.role?.toLowerCase().includes(q)
    );
  }

  toggleActive(user: any): void {
    this.http.put<any>(
      `http://localhost:8081/api/users/admin/${user.id}/toggle-active`,
      {}
    ).subscribe(updated => {
      user.actif = updated.actif;
      this.snack.open(
        updated.actif ? '✓ Compte activé' : '✓ Compte désactivé',
        '',
        { duration: 2500, panelClass: ['success-snackbar'],
          horizontalPosition: 'end', verticalPosition: 'top' }
      );
    });
  }

  getRoleIcon(role: string): string {
    const icons: any = {
      ADMIN:    'admin_panel_settings',
      SELLER:   'storefront',
      CUSTOMER: 'person'
    };
    return icons[role] || 'person';
  }

  getRoleColor(role: string): string {
    const colors: any = {
      ADMIN:    '#9c27b0',
      SELLER:   '#ff9800',
      CUSTOMER: '#2196f3'
    };
    return colors[role] || '#757575';
  }

  getStats() {
    return {
      total:     this.users.length,
      admins:    this.users.filter(u => u.role === 'ADMIN').length,
      sellers:   this.users.filter(u => u.role === 'SELLER').length,
      customers: this.users.filter(u => u.role === 'CUSTOMER').length,
      actifs:    this.users.filter(u => u.actif).length,
    };
  }
}