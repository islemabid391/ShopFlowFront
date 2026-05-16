import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule, RouterModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule
  ],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  form: FormGroup;
  loading  = false;
  showPwd  = false;
  isSeller = false;

  steps = [
    { num: '1', title: 'Créez votre compte',    desc: 'Simple et rapide' },
    { num: '2', title: 'Explorez le catalogue', desc: 'Des milliers de produits' },
    { num: '3', title: 'Commandez facilement',  desc: 'Livraison rapide' },
  ];

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      prenom:              ['', Validators.required],
      nom:                 ['', Validators.required],
      email:               ['', [Validators.required, Validators.email]],
      password:            ['', [Validators.required, Validators.minLength(6)]],
      role:                ['CUSTOMER'],
      nomBoutique:         [''],
      descriptionBoutique: [''],
    });
  }

  selectRole(role: string): void {
    this.form.patchValue({ role });
    this.isSeller = role === 'SELLER';
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.auth.register(this.form.value).subscribe({
      next: res => {
        this.loading = false;
        if (res.role === 'SELLER') this.router.navigate(['/dashboard/seller']);
        else                       this.router.navigate(['/']);
      },
      error: () => this.loading = false
    });
  }
}