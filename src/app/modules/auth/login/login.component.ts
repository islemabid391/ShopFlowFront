import { Component, OnInit } from '@angular/core';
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
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, RouterModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  showPwd = false;

  features = [
    { icon: 'storefront',     text: 'Des milliers de produits' },
    { icon: 'local_shipping', text: 'Livraison rapide en Tunisie' },
    { icon: 'security',       text: 'Paiement 100% sécurisé' },
    { icon: 'support_agent',  text: 'Support client disponible' },
  ];

  testAccounts = [
    { role: 'Admin',  icon: 'admin_panel_settings',
      email: 'admin@shopflow.tn',    password: 'admin123' },
    { role: 'Seller', icon: 'storefront',
      email: 'seller@shopflow.tn',   password: 'seller123' },
    { role: 'Client', icon: 'person',
      email: 'customer@shopflow.tn', password: 'customer123' },
  ];

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      email:    ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  fillAccount(acc: { email: string; password: string }): void {
    this.form.patchValue({ email: acc.email, password: acc.password });
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.auth.login(this.form.value).subscribe({
      next: res => {
        this.loading = false;
        if      (res.role === 'ADMIN')  this.router.navigate(['/dashboard/admin']);
        else if (res.role === 'SELLER') this.router.navigate(['/dashboard/seller']);
        else                            this.router.navigate(['/']);
      },
      error: () => this.loading = false
    });
  }
}