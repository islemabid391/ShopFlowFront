import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup,
         ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { ReviewService } from '../../../core/services/review.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product } from '../../../core/models/product.model';
import { Review } from '../../../core/models/review.model';
import { RatingStarsComponent } from
  '../../../shared/components/rating-stars/rating-stars.component';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    CommonModule, RouterModule, ReactiveFormsModule,
    MatButtonModule, MatIconModule, MatTabsModule,
    MatFormFieldModule, MatInputModule,
    MatSnackBarModule, MatProgressSpinnerModule,
    MatDividerModule, RatingStarsComponent
  ],
  templateUrl: './product-detail.component.html',
  styleUrls:   ['./product-detail.component.scss']
})
export class ProductDetailComponent implements OnInit {
  product:  Product | null = null;
  reviews:  Review[] = [];
  loading   = true;
  quantity  = 1;
  adding    = false;
  productId = 0;
  Math      = Math;

  // Avis
  reviewForm:     FormGroup;
  selectedNote    = 0;
  submittingRev   = false;
  alreadyReviewed = false;
  noteLabels      = ['Très mauvais','Mauvais','Correct','Bien','Excellent'];

  constructor(
    private route:      ActivatedRoute,
    private productSvc: ProductService,
    private cartSvc:    CartService,
    private reviewSvc:  ReviewService,
    private fb:         FormBuilder,
    private snack:      MatSnackBar,
    public  auth:       AuthService
  ) {
    this.reviewForm = this.fb.group({
      commentaire: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');

    // ✅ Fix NaN : vérifier que l'id est valide
    if (!idParam || idParam === 'new' || isNaN(Number(idParam))) {
      this.loading = false;
      return;
    }

    this.productId = Number(idParam);

    // Charger le produit
    this.productSvc.getById(this.productId).subscribe({
      next: p => { this.product = p; this.loading = false; },
      error: ()  => { this.loading = false; }
    });

    // Charger les avis approuvés
    this.reviewSvc.getByProduct(this.productId).subscribe({
      next: r => {
        this.reviews = r;
        if (this.auth.isCustomer()) {
          this.alreadyReviewed = r.some(
            rev => rev.customerId === this.auth.currentUser?.userId
          );
        }
      },
      error: () => {} // Silencieux si pas d'avis
    });
  }

  increment(): void {
    if (this.product && this.quantity < this.product.stock)
      this.quantity++;
  }

  decrement(): void {
    if (this.quantity > 1) this.quantity--;
  }

  addToCart(): void {
    if (!this.product || !this.auth.isCustomer()) return;
    this.adding = true;
    this.cartSvc.addItem({
      productId: this.product.id,
      quantite:  this.quantity
    }).subscribe({
      next: () => {
        this.adding = false;
        this.snack.open(
          `✓ ${this.product!.nom} ajouté au panier`, '',
          { duration: 3000, panelClass: ['success-snackbar'],
            horizontalPosition: 'end', verticalPosition: 'top' }
        );
      },
      error: err => {
        this.adding = false;
        const msg = err.error?.error || 'Erreur lors de l\'ajout';
        this.snack.open(msg, 'Fermer', { duration: 3000 });
      }
    });
  }

  submitReview(): void {
    if (this.reviewForm.invalid || this.selectedNote === 0) {
      this.snack.open(
        'Sélectionnez une note (1-5) et rédigez un commentaire', '',
        { duration: 3000, horizontalPosition: 'end', verticalPosition: 'top' }
      );
      return;
    }

    this.submittingRev = true;
    this.reviewSvc.create({
      productId:   this.productId,
      note:        this.selectedNote,
      commentaire: this.reviewForm.value.commentaire
    }).subscribe({
      next: () => {
        this.submittingRev   = false;
        this.alreadyReviewed = true;
        this.selectedNote    = 0;
        this.reviewForm.reset();
        this.snack.open(
          '✓ Avis soumis avec succès ! Il sera visible après modération.', '',
          { duration: 4000, panelClass: ['success-snackbar'],
            horizontalPosition: 'end', verticalPosition: 'top' }
        );
      },
      error: err => {
        this.submittingRev = false;
        const msg = err.error?.error || 'Erreur lors de la soumission';
        this.snack.open(msg, 'Fermer', { duration: 4000 });
      }
    });
  }

  getDiscount(): number {
    if (!this.product?.prixPromo) return 0;
    return Math.round(
      (1 - this.product.prixPromo / this.product.prix) * 100
    );
  }

  get avgNote(): number {
    if (!this.reviews.length) return 0;
    return this.reviews.reduce((s, r) => s + r.note, 0) / this.reviews.length;
  }

  getStarCount(n: number): number {
    return this.reviews.filter(r => r.note === n).length;
  }

  get stars(): number[] { return [1,2,3,4,5]; }
}