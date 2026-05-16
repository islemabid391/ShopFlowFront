import { Component, OnInit, AfterViewInit,
         ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';
import { DashboardService } from '../../../core/services/dashboard.service';
import { ProductService } from '../../../core/services/product.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product } from '../../../core/models/product.model';

Chart.register(...registerables);

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule,
    MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatTableModule, MatSnackBarModule
  ],
  templateUrl: './seller.component.html',
  styleUrls: ['./seller.component.scss']
})
export class SellerComponent
       implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('stockChart') stockChartRef!: ElementRef;

  stats:    any      = null;
  products: Product[] = [];
  loading   = true;
  today     = new Date();

  statCards: any[] = [];
  displayedColumns = ['nom','prix','stock','statut','actions'];
  private stockChart?: Chart;
  private chartsReady = false;

  constructor(
    private dashSvc:    DashboardService,
    private productSvc: ProductService,
    private snack:      MatSnackBar,
    public  auth:       AuthService
  ) {}

  ngOnInit(): void {
    this.dashSvc.getSellerStats().subscribe({
      next: s => {
        this.stats = s;
        this.statCards = [
          { icon: 'payments',     label: 'Mes revenus',
            value: (s.revenue || 0).toLocaleString('fr-TN') + ' TND',
            color: '#4caf50', bg: '#e8f5e9' },
          { icon: 'hourglass_empty', label: 'Commandes en attente',
            value: s.commandesEnAttente || 0,
            color: '#ff9800', bg: '#fff3e0' },
          { icon: 'inventory_2',  label: 'Mes produits',
            value: s.mesProduits || 0,
            color: '#3949ab', bg: '#e8eaf6' },
        ];
        this.loading = false;
        if (this.chartsReady) this.buildStockChart();
      },
      error: () => this.loading = false
    });

    const user = this.auth.currentUser;
    if (user) {
      this.productSvc.getAll({
        sellerId: user.userId, page: 0, size: 20
      }).subscribe(p => {
        this.products = p.content;
        if (!this.loading && this.chartsReady) this.buildStockChart();
      });
    }
  }

  ngAfterViewInit(): void {
    this.chartsReady = true;
    if (!this.loading) this.buildStockChart();
  }

  ngOnDestroy(): void { this.stockChart?.destroy(); }

  buildStockChart(): void {
    if (!this.stockChartRef || !this.products.length) return;
    this.stockChart?.destroy();

    const data = this.products.slice(0, 8);
    this.stockChart = new Chart(this.stockChartRef.nativeElement, {
      type: 'bar',
      data: {
        labels: data.map(p => p.nom.substring(0, 15)),
        datasets: [{
          label: 'Stock disponible',
          data:  data.map(p => p.stock),
          backgroundColor: data.map(p =>
            p.stock <= 5
              ? 'rgba(244,67,54,.8)'
              : p.stock <= 15
                ? 'rgba(255,152,0,.8)'
                : 'rgba(57,73,171,.8)'
          ),
          borderRadius: 6,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              afterLabel: ctx =>
                ctx.parsed.y! <= 5
                  ? '⚠️ Stock faible !'
                  : ''
            }
          }
        },
        scales: {
          y: { beginAtZero: true,
               grid: { color: 'rgba(0,0,0,.05)' } },
          x: { grid: { display: false },
               ticks: { maxRotation: 30 } }
        }
      }
    });
  }

  toggleProduct(product: Product): void {
    this.productSvc.update(product.id, {
      nom:         product.nom,
      description: product.description || '',
      prix:        product.prix,
      stock:       product.stock,
      categoryIds: [],
    }).subscribe(() => {
      this.snack.open('Produit mis à jour', '', { duration: 2000 });
    });
  }

  getLowStockCount(): number {
    return this.products.filter(p => p.stock <= 5).length;
  }
}