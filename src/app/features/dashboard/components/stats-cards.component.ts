import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AnalyticsService } from '../../../core/services/analytics.service';

@Component({
  selector: 'app-stats-cards',
  imports: [CommonModule, MatCardModule, MatIconModule],
  template: `
    <div class="stats-grid">
      <mat-card class="stat-card" [class.positive]="metrics().totalProfit > 0" [class.negative]="metrics().totalProfit < 0">
        <div class="stat-icon">
          <mat-icon>{{ metrics().totalProfit >= 0 ? 'trending_up' : 'trending_down' }}</mat-icon>
        </div>
        <div class="stat-content">
          <div class="stat-label">Total Profit/Loss</div>
          <div class="stat-value">{{ formatCurrency(metrics().totalProfit) }}</div>
        </div>
      </mat-card>

      <mat-card class="stat-card">
        <div class="stat-icon sales">
          <mat-icon>attach_money</mat-icon>
        </div>
        <div class="stat-content">
          <div class="stat-label">Total Sales</div>
          <div class="stat-value">{{ formatCurrency(metrics().totalSales) }}</div>
        </div>
      </mat-card>

      <mat-card class="stat-card">
        <div class="stat-icon purchases">
          <mat-icon>shopping_cart</mat-icon>
        </div>
        <div class="stat-content">
          <div class="stat-label">Total Purchases</div>
          <div class="stat-value">{{ formatCurrency(metrics().totalPurchases) }}</div>
        </div>
      </mat-card>

      <mat-card class="stat-card">
        <div class="stat-icon">
          <mat-icon>inventory</mat-icon>
        </div>
        <div class="stat-content">
          <div class="stat-label">Items Sold</div>
          <div class="stat-value">{{ metrics().itemsSold }}</div>
        </div>
      </mat-card>

      <mat-card class="stat-card">
        <div class="stat-icon">
          <mat-icon>shopping_bag</mat-icon>
        </div>
        <div class="stat-content">
          <div class="stat-label">Items Purchased</div>
          <div class="stat-value">{{ metrics().itemsPurchased }}</div>
        </div>
      </mat-card>

      <mat-card class="stat-card">
        <div class="stat-icon">
          <mat-icon>calculate</mat-icon>
        </div>
        <div class="stat-content">
          <div class="stat-label">Avg Profit/Item</div>
          <div class="stat-value">{{ formatCurrency(metrics().averageProfitPerItem) }}</div>
        </div>
      </mat-card>

      <mat-card class="stat-card">
        <div class="stat-icon">
          <mat-icon>percent</mat-icon>
        </div>
        <div class="stat-content">
          <div class="stat-label">Win Rate</div>
          <div class="stat-value">{{ metrics().winRate.toFixed(1) }}%</div>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 24px;
    }

    .stat-card {
      display: flex;
      align-items: center;
      padding: 20px;
      transition: transform 0.2s, box-shadow 0.2s;
      cursor: default;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }

    .stat-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 56px;
      height: 56px;
      border-radius: 12px;
      background-color: #e3f2fd;
      margin-right: 16px;
    }

    .stat-icon mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #1976d2;
    }

    .stat-icon.sales {
      background-color: #e8f5e9;
    }

    .stat-icon.sales mat-icon {
      color: #4caf50;
    }

    .stat-icon.purchases {
      background-color: #ffebee;
    }

    .stat-icon.purchases mat-icon {
      color: #f44336;
    }

    .stat-card.positive .stat-icon {
      background-color: #e8f5e9;
    }

    .stat-card.positive .stat-icon mat-icon {
      color: #4caf50;
    }

    .stat-card.negative .stat-icon {
      background-color: #ffebee;
    }

    .stat-card.negative .stat-icon mat-icon {
      color: #f44336;
    }

    .stat-content {
      flex: 1;
    }

    .stat-label {
      font-size: 14px;
      color: #666;
      margin-bottom: 4px;
    }

    .stat-value {
      font-size: 24px;
      font-weight: 600;
      color: #333;
    }

    .stat-card.positive .stat-value {
      color: #4caf50;
    }

    .stat-card.negative .stat-value {
      color: #f44336;
    }
  `]
})
export class StatsCardsComponent {
  private analyticsService = inject(AnalyticsService);

  protected metrics = this.analyticsService.metrics;

  protected formatCurrency(value: number): string {
    const prefix = value >= 0 ? '$' : '-$';
    return prefix + Math.abs(value).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
}
