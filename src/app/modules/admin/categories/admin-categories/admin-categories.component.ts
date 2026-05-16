import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup,
         ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { CategoryService } from '../../../../core/services/category.service';
import { HttpClient } from '@angular/common/http';
import { Category } from '../../../../core/models/category.model';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatDialogModule
  ],
  templateUrl: './admin-categories.component.html',
  styleUrls: ['./admin-categories.component.scss']
})
export class AdminCategoriesComponent implements OnInit {
  categories:  Category[] = [];
  loading      = true;
  showForm     = false;
  saving       = false;
  editId:      number | null = null;

  form: FormGroup;

  constructor(
    private fb:          FormBuilder,
    private categorySvc: CategoryService,
    private http:        HttpClient,
    private snack:       MatSnackBar
  ) {
    this.form = this.fb.group({
      nom:        ['', Validators.required],
      description:[''],
      parentId:   [null],
    });
  }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.categorySvc.getAll().subscribe(c => {
      this.categories = c;
      this.loading    = false;
    });
  }

  openCreate(): void {
    this.editId   = null;
    this.showForm = true;
    this.form.reset({ nom: '', description: '', parentId: null });
  }

  openEdit(cat: Category): void {
    this.editId   = cat.id;
    this.showForm = true;
    this.form.patchValue({
      nom:         cat.nom,
      description: cat.description,
      parentId:    cat.parentId,
    });
  }

  save(): void {
  if (this.form.invalid) return;
  this.saving = true;

  // ✅ Envoyer parentId directement, le backend gère
  const payload: any = {
    nom:         this.form.value.nom,
    description: this.form.value.description || '',
    parentId:    this.form.value.parentId || null,
  };

  const url = this.editId
    ? `http://localhost:8081/api/categories/${this.editId}`
    : `http://localhost:8081/api/categories`;
  const method = this.editId ? 'put' : 'post';

  this.http[method]<any>(url, payload).subscribe({
    next: () => {
      this.saving   = false;
      this.showForm = false;
      this.editId   = null;
      this.form.reset({ nom: '', description: '', parentId: null });
      this.load();
      this.snack.open(
        `✓ Catégorie ${this.editId ? 'modifiée' : 'créée'} !`, '',
        { duration: 2500, panelClass: ['success-snackbar'],
          horizontalPosition: 'end', verticalPosition: 'top' }
      );
    },
    error: err => {
      this.saving = false;
      const msg = err.error?.error || 'Erreur';
      this.snack.open(msg, 'Fermer', { duration: 4000 });
    }
  });
}

  delete(id: number, nom: string): void {
    if (!confirm(`Supprimer la catégorie "${nom}" ?`)) return;
    this.http.delete(`http://localhost:8081/api/categories/${id}`)
      .subscribe(() => {
        this.load();
        this.snack.open('Catégorie supprimée', '', { duration: 2000 });
      });
  }

  // Catégories disponibles pour le parent (exclure elle-même)
  get parentOptions(): Category[] {
    return this.categories.filter(c =>
      c.id !== this.editId && !c.parentId
    );
  }
}