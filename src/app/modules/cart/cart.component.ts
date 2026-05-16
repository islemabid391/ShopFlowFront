import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';

export interface CartItem {
  id: number;
  productId: number;
  productNom: string;
  productImageUrl?: string;
  prix: number;
  quantite: number;
  variantId?: number;
}

export interface CartDetail {
  cartId: number;
  items: number;
  lignes: CartItem[];
  sousTotal: number;
  remise: number;
  fraisLivraison: number;
  total: number;
  coupon: string | null;
}

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule,
    MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule,
    MatDividerModule
  ],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss']
})
export class CartComponent implements OnInit {
  cart: CartDetail | null = null;
  loading    = true;
  couponCode = '';
  applying   = false;
  ordering   = false;
  updatingId: number | null = null;

  constructor(
    private cartSvc:  CartService,
    private orderSvc: OrderService,
    private snack:    MatSnackBar,
    public  auth:     AuthService
  ) {}

  ngOnInit(): void { this.loadCart(); }

  loadCart(): void {
    this.loading = true;
    this.cartSvc.getCart().subscribe({
      next: res => {
        this.cart    = res as any;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  updateQty(itemId: number, qty: number): void {
    this.updatingId = itemId;
    this.cartSvc.updateItem(itemId, qty).subscribe({
      next: res => {
        this.cart    = res as any;
        this.updatingId = null;
      },
      error: () => this.updatingId = null
    });
  }

  removeItem(itemId: number): void {
    this.updatingId = itemId;
    this.cartSvc.removeItem(itemId).subscribe({
      next: res => {
        this.cart    = res as any;
        this.updatingId = null;
        this.snack.open('Article retiré du panier', '', {
          duration: 2000, horizontalPosition: 'end', verticalPosition: 'top'
        });
      },
      error: () => this.updatingId = null
    });
  }

  applyCoupon(): void {
    if (!this.couponCode.trim()) return;
    this.applying = true;
    this.cartSvc.applyCoupon(this.couponCode.trim()).subscribe({
      next: res => {
        this.cart    = res as any;
        this.applying = false;
        this.snack.open('✓ Coupon appliqué !', '', {
          duration: 2500, panelClass: ['success-snackbar'],
          horizontalPosition: 'end', verticalPosition: 'top'
        });
      },
      error: () => this.applying = false
    });
  }

  removeCoupon(): void {
    this.cartSvc.removeCoupon().subscribe(res => {
      this.cart = res as any;
      this.couponCode = '';
    });
  }
}