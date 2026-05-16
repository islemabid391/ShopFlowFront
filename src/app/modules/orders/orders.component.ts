import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { Order } from '../../core/models/order.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule,
    MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule,
    MatExpansionModule, MatSelectModule
  ],
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss']
})
export class OrdersComponent implements OnInit {
  orders:       Order[] = [];
  loading       = true;
  cancellingId: number | null = null;

  constructor(
    private orderSvc: OrderService,
    private snack:    MatSnackBar,
    public  auth:     AuthService
  ) {}

  ngOnInit(): void {
    // Admin et Seller voient toutes les commandes
    if (this.auth.isAdmin()) {
      this.orderSvc.getAll().subscribe({
        next: o  => { this.orders = o;  this.loading = false; },
        error: () => this.loading = false
      });
    } else if (this.auth.isSeller()) {
      // Seller voit les commandes contenant ses produits
      this.orderSvc.getAll().subscribe({
        next: o  => { this.orders = o;  this.loading = false; },
        error: () => this.loading = false
      });
    } else {
      // Customer voit ses commandes
      this.orderSvc.getMyOrders().subscribe({
        next: o  => { this.orders = o;  this.loading = false; },
        error: () => this.loading = false
      });
    }
  }

  cancel(id: number): void {
    this.cancellingId = id;
    this.orderSvc.cancel(id).subscribe({
      next: updated => {
        const idx = this.orders.findIndex(o => o.id === id);
        if (idx > -1) this.orders[idx] = updated;
        this.cancellingId = null;
        this.snack.open('Commande annulée', '', {
          duration: 3000,
          horizontalPosition: 'end',
          verticalPosition: 'top'
        });
      },
      error: () => this.cancellingId = null
    });
  }

  updateStatus(id: number, status: string): void {
    this.orderSvc.updateStatus(id, status as any).subscribe(updated => {
      const idx = this.orders.findIndex(o => o.id === id);
      if (idx > -1) this.orders[idx] = updated;
    });
  }

  canCancel(order: Order): boolean {
    return (order.statut === 'PENDING' || order.statut === 'PAID')
           && this.auth.isCustomer();
  }

  canUpdateStatus(): boolean {
    return this.auth.isAdmin() || this.auth.isSeller();
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      PENDING:    'En attente',
      PAID:       'Payée',
      PROCESSING: 'En traitement',
      SHIPPED:    'Expédiée',
      DELIVERED:  'Livrée',
      CANCELLED:  'Annulée',
      REFUNDED:   'Remboursée'
    };
    return map[status] || status;
  }

  statusIcon(status: string): string {
    const map: Record<string, string> = {
      PENDING:    'hourglass_empty',
      PAID:       'check_circle',
      PROCESSING: 'settings',
      SHIPPED:    'local_shipping',
      DELIVERED:  'done_all',
      CANCELLED:  'cancel',
      REFUNDED:   'currency_exchange'
    };
    return map[status] || 'info';
  }

  isStepDone(current: string, step: string): boolean {
    const order = ['PENDING','PAID','PROCESSING','SHIPPED','DELIVERED'];
    return order.indexOf(current) >= order.indexOf(step);
  }
}