import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatBadgeModule } from '@angular/material/badge';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product } from '../../../core/models/product.model';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule, RouterModule, ReactiveFormsModule,
    MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatPaginatorModule, MatProgressSpinnerModule,
    MatBadgeModule, MatSnackBarModule, MatTooltipModule
  ],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit {
  products:    Product[]  = [];
  categories:  Category[] = [];
  loading      = true;
  total        = 0;
  page         = 0;
  pageSize     = 12;
  viewMode: 'grid' | 'list' = 'grid';
  filtersOpen  = false;
  addingToCart: number | null = null;

  form: FormGroup;
  skeletons = Array(12);

  sortOptions = [
    { value: 'dateCreation', label: 'Plus récents' },
    { value: 'prix',         label: 'Prix croissant' },
    { value: 'nom',          label: 'Nom A-Z' },
  ];

  constructor(
    private productSvc:  ProductService,
    private categorySvc: CategoryService,
    private cartSvc:     CartService,
    private snack:       MatSnackBar,
    private route:       ActivatedRoute,
    private fb:          FormBuilder,
    public  auth:        AuthService
  ) {
    this.form = this.fb.group({
      search:     [''],
      categoryId: [null],
      minPrix:    [null],
      maxPrix:    [null],
      promoOnly:  [false],
      sortBy:     ['dateCreation']
    });
  }

  get activeFiltersCount(): number {
    const v = this.form.value;
    return [v.categoryId, v.minPrix, v.maxPrix,
            v.promoOnly, v.search].filter(Boolean).length;
  }

  ngOnInit(): void {
    this.categorySvc.getAll().subscribe(c => this.categories = c);

    this.route.queryParams.subscribe(params => {
      if (params['categoryId'])
        this.form.patchValue({ categoryId: +params['categoryId'] });
      if (params['promoOnly'])
        this.form.patchValue({ promoOnly: true });
      this.loadProducts();
    });

    this.form.get('search')!.valueChanges.pipe(
      debounceTime(400), distinctUntilChanged()
    ).subscribe(() => { this.page = 0; this.loadProducts(); });

    ['categoryId','minPrix','maxPrix','promoOnly','sortBy'].forEach(k => {
      this.form.get(k)!.valueChanges.subscribe(() => {
        this.page = 0; this.loadProducts();
      });
    });
  }

  loadProducts(): void {
    this.loading = true;
    const v = this.form.value;

    const obs = v.search
      ? this.productSvc.search(v.search, this.page, this.pageSize)
      : this.productSvc.getAll({
          categoryId: v.categoryId ?? undefined,
          minPrix:    v.minPrix    ?? undefined,
          maxPrix:    v.maxPrix    ?? undefined,
          promoOnly:  v.promoOnly  ?? false,
          sortBy:     v.sortBy     ?? 'dateCreation',
          page: this.page, size: this.pageSize
        });

    obs.subscribe({
      next: res => {
        this.products = res.content;
        this.total    = res.totalElements;
        this.loading  = false;
      },
      error: () => this.loading = false
    });
  }

  onPageChange(e: PageEvent): void {
    this.page     = e.pageIndex;
    this.pageSize = e.pageSize;
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  addToCart(product: Product): void {
    if (!this.auth.isLoggedIn() || !this.auth.isCustomer()) {
      this.snack.open('Connectez-vous en tant que client pour ajouter des produits au panier.', 'OK', {
        duration: 4000,
        panelClass: ['error-snackbar'],
        horizontalPosition: 'end',
        verticalPosition: 'top'
      });
      return;
    }

    this.addingToCart = product.id;
    this.cartSvc.addItem({ productId: product.id, quantite: 1 }).subscribe({
      next: () => {
        this.addingToCart = null;
        this.snack.open(`✓ ${product.nom} ajouté`, '', {
          duration: 2500, panelClass: ['success-snackbar'],
          horizontalPosition: 'end', verticalPosition: 'top'
        });
      },
      error: () => this.addingToCart = null
    });
  }

  resetFilters(): void {
    this.form.reset({
      search: '', categoryId: null, minPrix: null,
      maxPrix: null, promoOnly: false, sortBy: 'dateCreation'
    });
    this.page = 0;
    this.loadProducts();
  }

  getDiscount(p: Product): number {
    if (!p.prixPromo) return 0;
    return Math.round((1 - p.prixPromo / p.prix) * 100);
  }
}