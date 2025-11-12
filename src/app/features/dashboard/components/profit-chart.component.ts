import { Component, ViewChild, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { NgApexchartsModule, ChartComponent, ApexChart, ApexXAxis, ApexYAxis, ApexStroke, ApexDataLabels, ApexLegend, ApexGrid, ApexTooltip, ApexFill } from 'ng-apexcharts';
import { AnalyticsService } from '../../../core/services/analytics.service';

export type ProfitChartOptions = {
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
  fill: ApexFill;
};

@Component({
  selector: 'app-profit-chart',
  imports: [CommonModule, MatCardModule, NgApexchartsModule],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title>Cumulative Profit/Loss Over Time</mat-card-title>
        <mat-card-subtitle>Track your total profit or loss accumulated over time</mat-card-subtitle>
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
          [fill]="chartOptions.fill"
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
export class ProfitChartComponent {
  @ViewChild('chart') chart?: ChartComponent;

  public chartOptions: ProfitChartOptions;

  constructor(private analyticsService: AnalyticsService) {
    this.chartOptions = {
      series: [
        {
          name: 'Cumulative Profit',
          data: [],
        },
      ],
      chart: {
        type: 'area',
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
          text: 'Profit/Loss ($)',
        },
        labels: {
          formatter: (value: number) => {
            const prefix = value >= 0 ? '$' : '-$';
            return prefix + Math.abs(value).toLocaleString('en-US', {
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
            const prefix = value >= 0 ? '$' : '-$';
            return prefix + Math.abs(value).toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            });
          },
        },
      },
      colors: ['#667eea'],
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.7,
          opacityTo: 0.3,
          stops: [0, 90, 100],
        },
      },
    };

    effect(() => {
      const profitData = this.analyticsService.profitChartData();
      this.updateChart(profitData);
    });
  }

  private updateChart(profitData: Array<{ date: string; value: number }>): void {
    const data = profitData.map(item => ({
      x: new Date(item.date).getTime(),
      y: item.value,
    }));

    this.chartOptions.series = [
      {
        name: 'Cumulative Profit',
        data: data,
      },
    ];

    // Change color based on whether overall profit is positive or negative
    if (data.length > 0) {
      const finalValue = data[data.length - 1].y;
      this.chartOptions.colors = finalValue >= 0 ? ['#4caf50'] : ['#f44336'];
    }
  }
}
