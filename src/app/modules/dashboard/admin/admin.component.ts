import { Component, OnInit, AfterViewInit,
         ViewChild, ElementRef, OnDestroy,
         ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Chart, registerables } from 'chart.js';
import { DashboardService } from '../../../core/services/dashboard.service';
import { OrderService } from '../../../core/services/order.service';
import { ReviewService } from '../../../core/services/review.service';
import { AuthService } from '../../../core/services/auth.service';
import { Order } from '../../../core/models/order.model';
import { Review } from '../../../core/models/review.model';
import { RatingStarsComponent } from
  '../../../shared/components/rating-stars/rating-stars.component';

Chart.register(...registerables);

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule,
    MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatTableModule,
    MatSelectModule, MatSnackBarModule, MatTooltipModule,
    RatingStarsComponent
  ],
  templateUrl: './admin.component.html',
  styleUrls:   ['./admin.component.scss']
})
export class AdminComponent
       implements OnInit, AfterViewInit, OnDestroy {

  // ✅ Ces refs sont dans des *ngIf — on les lit dynamiquement
  @ViewChild('revenueChart')    revenueChartRef!: ElementRef;
  @ViewChild('ordersChart')     ordersChartRef!:  ElementRef;
  @ViewChild('categoriesChart') catChartRef!:     ElementRef;
  @ViewChild('reviewsChart')    reviewsChartRef!: ElementRef;

  stats:          any      = null;
  orders:         Order[]  = [];
  users:          any[]    = [];
  pendingReviews: Review[] = [];
  allReviews:     Review[] = [];
  loading         = true;
  statCards:      any[]    = [];

  displayedColumns = ['numero','customer','total','statut','date','actions'];
  today       = new Date();
  currentYear = new Date().getFullYear();

  private revenueChart?: Chart;
  private ordersChart?:  Chart;
  private catChart?:     Chart;
  private reviewsChart?: Chart;

  // ✅ Suivi du chargement des données
  private statsLoaded  = false;
  private ordersLoaded = false;

  constructor(
    private dashSvc:   DashboardService,
    private orderSvc:  OrderService,
    private reviewSvc: ReviewService,
    private snack:     MatSnackBar,
    private http:      HttpClient,
    private cdr:       ChangeDetectorRef,
    public  auth:      AuthService
  ) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadOrders();
    this.loadUsers();
    this.loadReviews();
  }

  ngAfterViewInit(): void {
    // Ne rien faire ici — les charts sont construits après loading=false
  }

  ngOnDestroy(): void {
    this.revenueChart?.destroy();
    this.ordersChart?.destroy();
    this.catChart?.destroy();
    this.reviewsChart?.destroy();
  }

  // ── Loaders ────────────────────────────────────────────────

  private loadStats(): void {
    this.dashSvc.getAdminStats().subscribe({
      next: s => {
        this.stats = s;
        this.statCards = [
          { icon: 'payments',
            label: 'Chiffre d\'affaires',
            value: this.formatTND(s.chiffreAffaires || 0),
            color: '#4caf50', bg: '#e8f5e9' },
          { icon: 'receipt_long',
            label: 'Total commandes',
            value: s.totalCommandes || 0,
            color: '#2196f3', bg: '#e3f2fd' },
          { icon: 'inventory_2',
            label: 'Produits actifs',
            value: s.totalProduits || 0,
            color: '#ff9800', bg: '#fff3e0' },
          { icon: 'group',
            label: 'Utilisateurs',
            value: s.totalUtilisateurs || 0,
            color: '#9c27b0', bg: '#f3e5f5' },
        ];
        this.statsLoaded = true;
        this.checkAndBuildCharts();
      },
      error: () => { this.loading = false; }
    });
  }

  private loadOrders(): void {
    this.orderSvc.getAll().subscribe({
      next: o => {
        this.orders      = o;
        this.ordersLoaded = true;
        this.checkAndBuildCharts();
      },
      error: () => {}
    });
  }

  private loadUsers(): void {
    this.http.get<any[]>('http://localhost:8081/api/users/admin/all')
      .subscribe({ next: u => this.users = u, error: () => {} });
  }

  private loadReviews(): void {
    this.reviewSvc.getPending().subscribe({
      next: r => this.pendingReviews = r, error: () => {}
    });
    this.reviewSvc.getAll().subscribe({
      next: r => { this.allReviews = r; }, error: () => {}
    });
  }

  // ✅ Attendre que stats ET orders soient chargés
  private checkAndBuildCharts(): void {
    if (this.statsLoaded && this.ordersLoaded) {
      this.loading = false;
      // ✅ Laisser Angular rendre le template *ngIf="!loading" AVANT de créer les charts
      setTimeout(() => {
        this.cdr.detectChanges();
        this.buildCharts();
      }, 200);
    }
  }

  // ── Charts ─────────────────────────────────────────────────

  buildCharts(): void {
    this.buildRevenueChart();
    this.buildOrdersStatusChart();
    this.buildCategoriesChart();
    this.buildReviewsChart();
  }

  private buildRevenueChart(): void {
    const el = document.getElementById('revenueChart') as HTMLCanvasElement;
    if (!el) return;
    this.revenueChart?.destroy();

    const months = ['Jan','Fév','Mar','Avr','Mai','Jun',
                    'Jul','Aoû','Sep','Oct','Nov','Déc'];
    const currentMonth = new Date().getMonth();
    const labels = months.slice(0, currentMonth + 1);
    const data = labels.map((_, i) =>
      Math.round(Math.random() * 8000 + 2000 + i * 300)
    );

    this.revenueChart = new Chart(el, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Chiffre d\'affaires (TND)',
          data,
          borderColor:     '#3949ab',
          backgroundColor: 'rgba(57,73,171,.08)',
          borderWidth:     2.5,
          pointBackgroundColor: '#3949ab',
          pointRadius:     4,
          pointHoverRadius: 6,
          tension:         0.4,
          fill:            true,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx =>
                ` ${(ctx.parsed.y as number).toLocaleString()} TND`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,0,0,.04)' },
            ticks: { callback: (v: any) => Number(v).toLocaleString() + ' TND' }
          },
          x: { grid: { display: false } }
        }
      }
    });
  }

  private buildOrdersStatusChart(): void {
    const el = document.getElementById('ordersChart') as HTMLCanvasElement;
    if (!el || !this.orders.length) return;
    this.ordersChart?.destroy();

    const counts: Record<string, number> = {};
    this.orders.forEach(o => {
      counts[o.statut] = (counts[o.statut] || 0) + 1;
    });

    const labelMap: Record<string, string> = {
      PENDING:    'En attente',
      PAID:       'Payée',
      PROCESSING: 'En traitement',
      SHIPPED:    'Expédiée',
      DELIVERED:  'Livrée',
      CANCELLED:  'Annulée'
    };

    const colorMap: Record<string, string> = {
      PENDING:    '#ff9800',
      PAID:       '#4caf50',
      PROCESSING: '#2196f3',
      SHIPPED:    '#00bcd4',
      DELIVERED:  '#8bc34a',
      CANCELLED:  '#f44336'
    };

    const keys = Object.keys(counts);
    this.ordersChart = new Chart(el, {
      type: 'doughnut',
      data: {
        labels:   keys.map(k => labelMap[k] || k),
        datasets: [{
          data:            keys.map(k => counts[k]),
          backgroundColor: keys.map(k => colorMap[k] || '#757575'),
          borderWidth:     2,
          borderColor:     '#fff',
          hoverBorderWidth: 3,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { padding: 14, font: { size: 11 }, boxWidth: 12 }
          }
        },
        cutout: '68%'
      }
    });
  }

  private buildCategoriesChart(): void {
    const el = document.getElementById('categoriesChart') as HTMLCanvasElement;
    if (!el || !this.stats?.topProduits?.length) return;
    this.catChart?.destroy();

    const top = this.stats.topProduits.slice(0, 6);
    this.catChart = new Chart(el, {
      type: 'bar',
      data: {
        labels: top.map((p: any) =>
          p.nom.length > 14 ? p.nom.substring(0, 14) + '…' : p.nom
        ),
        datasets: [{
          label: 'Stock',
          data:  top.map((p: any) => p.stock),
          backgroundColor: top.map((p: any) =>
            p.stock <= 5
              ? 'rgba(244,67,54,.8)'
              : p.stock <= 20
                ? 'rgba(255,152,0,.8)'
                : 'rgba(57,73,171,.8)'
          ),
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,.04)' } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  private buildReviewsChart(): void {
    const el = document.getElementById('reviewsChart') as HTMLCanvasElement;
    if (!el) return;
    this.reviewsChart?.destroy();

    const noteCounts = [1,2,3,4,5].map(n =>
      this.allReviews.filter(r => r.note === n).length
    );

    this.reviewsChart = new Chart(el, {
      type: 'bar',
      data: {
        labels: ['⭐ 1','⭐ 2','⭐ 3','⭐ 4','⭐ 5'],
        datasets: [{
          label: 'Avis',
          data:  noteCounts,
          backgroundColor: [
            'rgba(244,67,54,.8)',
            'rgba(255,152,0,.8)',
            'rgba(255,235,59,.8)',
            'rgba(139,195,74,.8)',
            'rgba(76,175,80,.8)',
          ],
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, ticks: { stepSize: 1 },
               grid: { color: 'rgba(0,0,0,.04)' } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  // ── Actions ────────────────────────────────────────────────

  updateOrderStatus(id: number, status: string): void {
    this.orderSvc.updateStatus(id, status as any).subscribe({
      next: updated => {
        const idx = this.orders.findIndex(o => o.id === id);
        if (idx > -1) this.orders[idx] = updated;
        setTimeout(() => this.buildOrdersStatusChart(), 150);
        this.snack.open('✓ Statut mis à jour', '', {
          duration: 2000, panelClass: ['success-snackbar'],
          horizontalPosition: 'end', verticalPosition: 'top'
        });
      }
    });
  }

  approveReview(id: number): void {
    this.reviewSvc.approve(id).subscribe({
      next: () => {
        this.pendingReviews = this.pendingReviews.filter(r => r.id !== id);
        this.snack.open('✓ Avis approuvé', '', {
          duration: 2500, panelClass: ['success-snackbar'],
          horizontalPosition: 'end', verticalPosition: 'top'
        });
        this.reviewSvc.getAll().subscribe(r => {
          this.allReviews = r;
          this.buildReviewsChart();
        });
      }
    });
  }

  deleteReview(id: number): void {
    this.reviewSvc.delete(id).subscribe({
      next: () => {
        this.pendingReviews = this.pendingReviews.filter(r => r.id !== id);
        this.allReviews     = this.allReviews.filter(r => r.id !== id);
        this.buildReviewsChart();
        this.snack.open('Avis supprimé', '', { duration: 2000 });
      }
    });
  }

  toggleUserActive(user: any): void {
    this.http.put<any>(
      `http://localhost:8081/api/users/admin/${user.id}/toggle-active`, {}
    ).subscribe(updated => {
      user.actif = updated.actif;
      this.snack.open(
        updated.actif ? '✓ Compte activé' : '✓ Compte désactivé', '',
        { duration: 2000, panelClass: ['success-snackbar'],
          horizontalPosition: 'end', verticalPosition: 'top' }
      );
    });
  }

  // ── Helpers ────────────────────────────────────────────────

  statusLabel(s: string): string {
    const m: Record<string, string> = {
      PENDING:    'En attente',
      PAID:       'Payée',
      PROCESSING: 'En traitement',
      SHIPPED:    'Expédiée',
      DELIVERED:  'Livrée',
      CANCELLED:  'Annulée'
    };
    return m[s] || s;
  }

  getUsersByRole(role: string): number {
    return this.users.filter(u => u.role === role).length;
  }

  getRoleColor(role: string): string {
    const c: Record<string, string> = {
      ADMIN:    '#9c27b0',
      SELLER:   '#ff9800',
      CUSTOMER: '#2196f3'
    };
    return c[role] || '#757575';
  }

  getRoleIcon(role: string): string {
    const i: Record<string, string> = {
      ADMIN:    'admin_panel_settings',
      SELLER:   'storefront',
      CUSTOMER: 'person'
    };
    return i[role] || 'person';
  }

  getAvgReviewNote(): string {
    const approved = this.allReviews.filter(r => r.approuve);
    if (!approved.length) return '—';
    const avg = approved.reduce((s, r) => s + r.note, 0) / approved.length;
    return avg.toFixed(1);
  }

  formatTND(n: number): string {
    return n.toLocaleString() + ' TND';
  }

  get recentOrders(): Order[] {
    return this.orders.slice(0, 10);
  }

  get lowStockProducts(): any[] {
    return (this.stats?.topProduits || []).filter((p: any) => p.stock <= 5);
  }
}