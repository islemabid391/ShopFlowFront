import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatTabsModule
  ],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  addressForm: FormGroup;
  addresses:    any[] = [];
  saving        = false;
  addingAddr    = false;
  showAddrForm  = false;

  private readonly API = 'http://localhost:8081/api';

  constructor(
    private fb:    FormBuilder,
    private http:  HttpClient,
    private snack: MatSnackBar,
    public  auth:  AuthService
  ) {
    const user = auth.currentUser;
    this.profileForm = this.fb.group({
      prenom: [user?.prenom || '', Validators.required],
      nom:    [user?.nom    || '', Validators.required],
    });
    this.addressForm = this.fb.group({
      rue:        ['', Validators.required],
      ville:      ['', Validators.required],
      codePostal: ['', Validators.required],
      pays:       ['Tunisie', Validators.required],
      principal:  [false],
    });
  }

  ngOnInit(): void {
    this.loadAddresses();
  }

  loadAddresses(): void {
    this.http.get<any[]>(`${this.API}/users/me/addresses`)
      .subscribe(a => this.addresses = a);
  }

  saveProfile(): void {
    if (this.profileForm.invalid) return;
    this.saving = true;
    this.http.put<any>(
      `${this.API}/users/me`,
      this.profileForm.value
    ).subscribe({
      next: updatedUser => {
        this.saving = false;

        // ✅ Mettre à jour le BehaviorSubject pour refléter dans la navbar
        const current = this.auth.currentUser;
        if (current) {
          const updated = {
            ...current,
            prenom: updatedUser.prenom,
            nom:    updatedUser.nom
          };
          // Mettre à jour le localStorage et le subject
          this.auth['userSubject'].next(updated);
          localStorage.setItem('sf_user', JSON.stringify(updated));
        }

        this.snack.open('✓ Profil mis à jour avec succès', '', {
          duration: 3000,
          panelClass: ['success-snackbar'],
          horizontalPosition: 'end',
          verticalPosition: 'top'
        });
      },
      error: () => this.saving = false
    });
  }

  addAddress(): void {
    if (this.addressForm.invalid) return;
    this.addingAddr = true;
    this.http.post<any>(
      `${this.API}/users/me/addresses`,
      this.addressForm.value
    ).subscribe({
      next: () => {
        this.addingAddr   = false;
        this.showAddrForm = false;
        this.addressForm.reset({ pays: 'Tunisie', principal: false });
        this.loadAddresses();
        this.snack.open('✓ Adresse ajoutée', '', {
          duration: 2500,
          panelClass: ['success-snackbar'],
          horizontalPosition: 'end',
          verticalPosition: 'top'
        });
      },
      error: () => this.addingAddr = false
    });
  }

  deleteAddress(id: number): void {
    this.http.delete(`${this.API}/users/me/addresses/${id}`)
      .subscribe(() => {
        this.addresses = this.addresses.filter(a => a.id !== id);
        this.snack.open('Adresse supprimée', '', { duration: 2000 });
      });
  }
}