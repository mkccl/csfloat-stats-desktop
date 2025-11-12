import { Component, ViewChild, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { NgApexchartsModule, ChartComponent, ApexChart, ApexXAxis, ApexYAxis, ApexStroke, ApexDataLabels, ApexLegend, ApexGrid, ApexTooltip } from 'ng-apexcharts';
import { AnalyticsService } from '../../../core/services/analytics.service';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  stroke: ApexStroke;
  dataLabels: ApexDataLabels;
  legend: ApexLegend;
  grid: ApexGrid;
  tooltip: ApexTooltip;
  colors: string[];
};

@Component({
  selector: 'app-sales-purchases-chart',
  imports: [CommonModule, MatCardModule, NgApexchartsModule],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title>Sales vs Purchases Over Time</mat-card-title>
        <mat-card-subtitle>Green line shows sales (revenue), Red line shows purchases (costs)</mat-card-subtitle>
      </mat-card-header>
      <mat-card-content>
        <apx-chart
          [series]="chartOptions.series"
          [chart]="chartOptions.chart"
          [xaxis]="chartOptions.xaxis"
          [yaxis]="chartOptions.yaxis"
          [stroke]="chartOptions.stroke"
          [dataLabels]="chartOptions.dataLabels"
          [legend]="chartOptions.legend"
          [grid]="chartOptions.grid"
          [tooltip]="chartOptions.tooltip"
          [colors]="chartOptions.colors"
        ></apx-chart>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    mat-card {
      margin-bottom: 24px;
    }

    mat-card-header {
      margin-bottom: 16px;
    }
  `]
})
export class SalesPurchasesChartComponent {
  @ViewChild('chart') chart?: ChartComponent;

  public chartOptions: ChartOptions;

  constructor(private analyticsService: AnalyticsService) {
    this.chartOptions = {
      series: [
        {
          name: 'Sales',
          data: [],
        },
        {
          name: 'Purchases',
          data: [],
        },
      ],
      chart: {
        type: 'line',
        height: 400,
        toolbar: {
          show: true,
        },
        zoom: {
          enabled: true,
        },
      },
      xaxis: {
        type: 'datetime',
        labels: {
          datetimeUTC: false,
        },
      },
      yaxis: {
        title: {
          text: 'Amount ($)',
        },
        labels: {
          formatter: (value: number) => {
            return '$' + value.toLocaleString('en-US', {
              minimumFractionDigits: 0,
              maximumFractionDigits: 0,
            });
          },
        },
      },
      stroke: {
        curve: 'smooth',
        width: 3,
      },
      dataLabels: {
        enabled: false,
      },
      legend: {
        show: true,
        position: 'top',
      },
      grid: {
        show: true,
        borderColor: '#e0e0e0',
      },
      tooltip: {
        x: {
          format: 'MMM dd, yyyy',
        },
        y: {
          formatter: (value: number) => {
            return '$' + value.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            });
          },
        },
      },
      colors: ['#4caf50', '#f44336'],
    };

    effect(() => {
      const chartData = this.analyticsService.chartData();
      this.updateChart(chartData);
    });
  }

  private updateChart(chartData: { sales: Array<{ date: string; value: number }>; purchases: Array<{ date: string; value: number }> }): void {
    const salesData = chartData.sales.map(item => ({
      x: new Date(item.date).getTime(),
      y: item.value,
    }));

    const purchasesData = chartData.purchases.map(item => ({
      x: new Date(item.date).getTime(),
      y: item.value,
    }));

    this.chartOptions.series = [
      {
        name: 'Sales',
        data: salesData,
      },
      {
        name: 'Purchases',
        data: purchasesData,
      },
    ];
  }
}
