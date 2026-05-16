import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { Product } from '../../core/models/product.model';
import { Category } from '../../core/models/category.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  featured:   Product[]  = [];
  promo:      Product[]  = [];
  categories: Category[] = [];
  loading    = true;
  skeletons  = [1,2,3,4,5,6,7,8];

  featuresList = [
    { icon: 'local_shipping', title: 'Livraison rapide',  desc: 'Partout en Tunisie en 24-48h' },
    { icon: 'security',       title: 'Paiement sécurisé', desc: 'Transaction 100% sécurisée' },
    { icon: 'autorenew',      title: 'Retours faciles',   desc: 'Retour gratuit sous 7 jours' },
    { icon: 'support_agent',  title: 'Support 24/7',      desc: 'Équipe disponible à tout moment' },
  ];

  constructor(
    private productSvc:  ProductService,
    private categorySvc: CategoryService,
    private cartSvc:     CartService,
    private snack:       MatSnackBar,
    public  auth:        AuthService
  ) {}

  ngOnInit(): void {
    this.productSvc.getAll({ page: 0, size: 8 }).subscribe({
      next: p => {
        this.featured = p.content;
        this.loading  = false;
      },
      error: () => {
        this.loading = false;
        // Continue without featured products if backend is unavailable
      }
    });
    this.productSvc.getAll({ promoOnly: true, page: 0, size: 4 })
      .subscribe({
        next: p => this.promo = p.content,
        error: () => {} // Continue without promo products if backend is unavailable
      });
    this.categorySvc.getAll()
      .subscribe({
        next: c => this.categories = c,
        error: () => {} // Continue without categories if backend is unavailable
      });
  }

  addToCart(productId: number, nom: string): void {
    if (!this.auth.isLoggedIn()) {
      this.snack.open('Connectez-vous pour ajouter des produits au panier.', 'OK', {
        duration: 4000,
        panelClass: ['error-snackbar'],
        horizontalPosition: 'end',
        verticalPosition: 'top'
      });
      return;
    }

    this.cartSvc.addItem({ productId, quantite: 1 }).subscribe({
      next: () => this.snack.open(`✓ ${nom} ajouté au panier`, '', {
        duration: 2500, panelClass: ['success-snackbar'],
        horizontalPosition: 'end', verticalPosition: 'top'
      })
    });
  }

  getDiscount(product: Product): number {
    if (!product.prixPromo) return 0;
    return Math.round((1 - product.prixPromo / product.prix) * 100);
  }
}