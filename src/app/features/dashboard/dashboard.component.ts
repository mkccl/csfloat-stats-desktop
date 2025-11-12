import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { Router } from '@angular/router';
import { AnalyticsService, DateRange } from '../../core/services/analytics.service';
import { StatsCardsComponent } from './components/stats-cards.component';
import { SalesPurchasesChartComponent } from './components/sales-purchases-chart.component';
import { ProfitChartComponent } from './components/profit-chart.component';

@Component({
  selector: 'app-dashboard',
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatInputModule,
    MatNativeDateModule,
    StatsCardsComponent,
    SalesPurchasesChartComponent,
    ProfitChartComponent,
  ],
  template: `
    <div class="dashboard-container">
      <mat-toolbar color="primary">
        <span>CSFloat Trading Analytics</span>
        <span class="spacer"></span>
        <button mat-icon-button (click)="goToUpload()">
          <mat-icon>cloud_upload</mat-icon>
        </button>
      </mat-toolbar>

      <div class="dashboard-content" *ngIf="analyticsService.hasData(); else noData">
        <div class="controls">
          <mat-form-field appearance="outline">
            <mat-label>Time Range</mat-label>
            <mat-select [value]="selectedRange()" (valueChange)="onDateRangeChange($event)">
              <mat-option value="daily">Last 24 Hours</mat-option>
              <mat-option value="weekly">Last 7 Days</mat-option>
              <mat-option value="14days">Last 14 Days</mat-option>
              <mat-option value="1month">Last Month</mat-option>
              <mat-option value="1year">Last Year</mat-option>
              <mat-option value="all">All Time</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <app-stats-cards />

        <div class="charts-section">
          <app-sales-purchases-chart />
          <app-profit-chart />
        </div>
      </div>

      <ng-template #noData>
        <div class="no-data">
          <mat-icon>insert_chart</mat-icon>
          <h2>No Data Available</h2>
          <p>Please upload your trade data to view analytics</p>
          <button mat-raised-button color="primary" (click)="goToUpload()">
            Upload Data
          </button>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .dashboard-container {
      min-height: 100vh;
      background-color: #f5f5f5;
    }

    .spacer {
      flex: 1 1 auto;
    }

    .dashboard-content {
      padding: 24px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .controls {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 24px;
    }

    .charts-section {
      display: grid;
      gap: 24px;
      margin-top: 24px;
    }

    .no-data {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: calc(100vh - 64px);
      text-align: center;
      color: #666;
    }

    .no-data mat-icon {
      font-size: 72px;
      width: 72px;
      height: 72px;
      margin-bottom: 16px;
      color: #999;
    }

    .no-data h2 {
      margin: 0 0 8px 0;
    }

    .no-data p {
      margin: 0 0 24px 0;
    }
  `]
})
export class DashboardComponent {
  protected selectedRange = signal<DateRange>('all');

  constructor(
    protected analyticsService: AnalyticsService,
    private router: Router
  ) {}

  protected onDateRangeChange(range: DateRange): void {
    this.selectedRange.set(range);
    this.analyticsService.setDateRange(range);
  }

  protected goToUpload(): void {
    this.router.navigate(['/upload']);
  }
}
