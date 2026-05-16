import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup,
         ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    CommonModule, RouterModule, ReactiveFormsModule,
    MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatCheckboxModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatDividerModule
  ],
  templateUrl: './product-form.component.html',
  styleUrls: ['./product-form.component.scss']
})
export class ProductFormComponent implements OnInit {
  form:       FormGroup;
  categories: Category[] = [];
  allCats:    Category[] = [];
  loading     = false;
  saving      = false;
  isEdit      = false;
  productId:  number | null = null;
  Math = Math;

  constructor(
    private fb:          FormBuilder,
    private productSvc:  ProductService,
    private categorySvc: CategoryService,
    private route:       ActivatedRoute,
    private router:      Router,
    private snack:       MatSnackBar
  ) {
    this.form = this.fb.group({
      nom:         ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      prix:        [null, [Validators.required, Validators.min(0)]],
      prixPromo:   [null],
      stock:       [0,   [Validators.required, Validators.min(0)]],
      imageUrl:    [''],
      categoryIds: [[]],
    });
  }

  ngOnInit(): void {
    // Charger catégories (liste plate)
    this.categorySvc.getAll().subscribe(cats => {
      this.categories = cats;
      // Aplatir les sous-catégories
      this.allCats = [];
      cats.forEach(c => {
        this.allCats.push(c);
        c.sousCategories.forEach(s => this.allCats.push(s));
      });
    });

    // Mode édition
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit    = true;
      this.productId = +id;
      this.loading   = true;
      this.productSvc.getById(+id).subscribe({
        next: p => {
          this.form.patchValue({
            nom:         p.nom,
            description: p.description,
            prix:        p.prix,
            prixPromo:   p.prixPromo,
            stock:       p.stock,
            imageUrl:    p.imageUrl,
          });
          this.loading = false;
        },
        error: () => this.loading = false
      });
    }
  }

  submit(): void {
    if (this.form.invalid) return;
    this.saving = true;

    const payload = this.form.value;

    const obs = this.isEdit && this.productId
      ? this.productSvc.update(this.productId, payload)
      : this.productSvc.create(payload);

    obs.subscribe({
      next: p => {
        this.saving = false;
        this.snack.open(
          `✓ Produit ${this.isEdit ? 'modifié' : 'créé'} avec succès !`,
          '',
          { duration: 3000, panelClass: ['success-snackbar'],
            horizontalPosition: 'end', verticalPosition: 'top' }
        );
        this.router.navigate(['/products', p.id]);
      },
      error: () => this.saving = false
    });
  }

  delete(): void {
    if (!this.productId) return;
    if (!confirm('Désactiver ce produit ?')) return;
    this.productSvc.delete(this.productId).subscribe(() => {
      this.snack.open('Produit désactivé', '', { duration: 2000 });
      this.router.navigate(['/dashboard/seller']);
    });
  }
}