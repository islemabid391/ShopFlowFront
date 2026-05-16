import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatRadioModule } from '@angular/material/radio';
import { MatStepperModule } from '@angular/material/stepper';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { CartResponse } from '../../core/models/cart.model';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule,
    MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule,
    MatRadioModule, MatStepperModule
  ],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.scss']
})
export class CheckoutComponent implements OnInit {
  cart:         CartResponse | null = null;
  addresses:    any[] = [];
  selectedAddr: number | null = null;
  loading       = true;
  ordering      = false;
  step          = 1; // 1=adresse, 2=récap, 3=confirmation
  confirmedOrder: any = null;

  constructor(
    private cartSvc:  CartService,
    private orderSvc: OrderService,
    private http:     HttpClient,
    private snack:    MatSnackBar,
    private router:   Router,
    public  auth:     AuthService
  ) {}

  ngOnInit(): void {
    this.cartSvc.getCart().subscribe({
      next: c => {
        this.cart = c;
        this.loading = false;
        // Rediriger si panier vide
        if (!c || c.items === 0) {
          this.router.navigate(['/cart']);
        }
      }
    });

    this.http.get<any[]>('http://localhost:8081/api/users/me/addresses')
      .subscribe(a => {
        this.addresses = a;
        // Sélectionner l'adresse principale par défaut
        const principal = a.find(addr => addr.principal);
        if (principal) this.selectedAddr = principal.id;
        else if (a.length > 0) this.selectedAddr = a[0].id;
      });
  }

  goToRecap(): void {
    if (!this.selectedAddr) {
      this.snack.open('Veuillez sélectionner une adresse', '', {
        duration: 2500, horizontalPosition: 'end', verticalPosition: 'top'
      });
      return;
    }
    this.step = 2;
  }

  placeOrder(): void {
    if (!this.selectedAddr) return;
    this.ordering = true;

    this.orderSvc.create({ addressId: this.selectedAddr }).subscribe({
      next: order => {
        this.confirmedOrder = order;
        this.ordering       = false;
        this.step           = 3;
      },
      error: () => this.ordering = false
    });
  }

  getSelectedAddress(): any {
    return this.addresses.find(a => a.id === this.selectedAddr);
  }
}