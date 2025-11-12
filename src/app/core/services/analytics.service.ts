import { Injectable, signal, computed } from '@angular/core';
import { CsFloatSoldType, Trade as SoldTrade } from '../../shared/types/csfloat-sold.interface';
import { CsFloatPurchasedType, Trade as PurchasedTrade } from '../../shared/types/csfloat-purchased.interface';

export type DateRange = 'daily' | 'weekly' | '14days' | '1month' | '1year' | 'all' | 'custom';

export interface AnalyticsMetrics {
  totalProfit: number;
  totalPurchases: number;
  totalSales: number;
  itemsPurchased: number;
  itemsSold: number;
  averageProfitPerItem: number;
  winRate: number;
}

export interface ChartDataPoint {
  date: string;
  value: number;
}

@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  // Signals for data storage
  private soldData = signal<CsFloatSoldType | null>(null);
  private purchasedData = signal<CsFloatPurchasedType | null>(null);

  // Date range signals
  private selectedDateRange = signal<DateRange>('all');
  private customStartDate = signal<Date | null>(null);
  private customEndDate = signal<Date | null>(null);

  // Computed signals for filtered data
  private filteredSoldTrades = computed(() => {
    const data = this.soldData();
    if (!data) return [];
    return this.filterTradesByDateRange(data.trades, 'sold');
  });

  private filteredPurchasedTrades = computed(() => {
    const data = this.purchasedData();
    if (!data) return [];
    return this.filterTradesByDateRange(data.trades, 'purchased');
  });

  // Computed metrics
  metrics = computed<AnalyticsMetrics>(() => {
    const sold = this.filteredSoldTrades();
    const purchased = this.filteredPurchasedTrades();

    // Convert cents to dollars
    const totalSales = sold.reduce((sum, trade) => sum + this.centsToDollars(trade.contract.price), 0);
    const totalPurchases = purchased.reduce((sum, trade) => sum + this.centsToDollars(trade.contract.price), 0);
    const totalProfit = totalSales - totalPurchases;

    const itemsSold = sold.length;
    const itemsPurchased = purchased.length;

    // Calculate win rate: items sold for more than average purchase price
    const avgPurchasePrice = itemsPurchased > 0 ? totalPurchases / itemsPurchased : 0;
    const profitableSales = sold.filter(trade => this.centsToDollars(trade.contract.price) > avgPurchasePrice).length;
    const winRate = itemsSold > 0 ? (profitableSales / itemsSold) * 100 : 0;

    const averageProfitPerItem = itemsSold > 0 ? totalProfit / itemsSold : 0;

    return {
      totalProfit,
      totalPurchases,
      totalSales,
      itemsPurchased,
      itemsSold,
      averageProfitPerItem,
      winRate,
    };
  });

  // Chart data for purchases and sales
  chartData = computed(() => {
    const sold = this.filteredSoldTrades();
    const purchased = this.filteredPurchasedTrades();

    const salesByDate = this.aggregateByDate(sold, 'sold');
    const purchasesByDate = this.aggregateByDate(purchased, 'purchased');

    return {
      sales: salesByDate,
      purchases: purchasesByDate,
    };
  });

  // Profit chart data
  profitChartData = computed(() => {
    const sold = this.filteredSoldTrades();
    const purchased = this.filteredPurchasedTrades();

    // Combine and sort all transactions by date
    const allTransactions: Array<{ date: Date; amount: number; type: 'sale' | 'purchase' }> = [
      ...sold.map(trade => ({
        date: new Date(trade.contract.sold_at || trade.created_at),
        amount: this.centsToDollars(trade.contract.price),
        type: 'sale' as const,
      })),
      ...purchased.map(trade => ({
        date: new Date(trade.created_at),
        amount: this.centsToDollars(trade.contract.price),
        type: 'purchase' as const,
      })),
    ].sort((a, b) => a.date.getTime() - b.date.getTime());

    // Calculate cumulative profit
    let cumulativeProfit = 0;
    const profitData: ChartDataPoint[] = allTransactions.map(transaction => {
      if (transaction.type === 'sale') {
        cumulativeProfit += transaction.amount;
      } else {
        cumulativeProfit -= transaction.amount;
      }
      return {
        date: transaction.date.toISOString().split('T')[0],
        value: cumulativeProfit,
      };
    });

    return profitData;
  });

  constructor() {}

  // Upload methods
  uploadSoldData(data: CsFloatSoldType): void {
    this.soldData.set(data);
  }

  uploadPurchasedData(data: CsFloatPurchasedType): void {
    this.purchasedData.set(data);
  }

  // Date range methods
  setDateRange(range: DateRange): void {
    this.selectedDateRange.set(range);
  }

  setCustomDateRange(start: Date, end: Date): void {
    this.customStartDate.set(start);
    this.customEndDate.set(end);
    this.selectedDateRange.set('custom');
  }

  getDateRange(): DateRange {
    return this.selectedDateRange();
  }

  // Helper methods
  private filterTradesByDateRange<T extends { created_at: string; contract: { sold_at?: string } }>(
    trades: T[],
    type: 'sold' | 'purchased'
  ): T[] {
    const range = this.selectedDateRange();
    const now = new Date();
    let startDate: Date;

    switch (range) {
      case 'daily':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 1);
        break;
      case 'weekly':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
        break;
      case '14days':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 14);
        break;
      case '1month':
        startDate = new Date(now);
        startDate.setMonth(now.getMonth() - 1);
        break;
      case '1year':
        startDate = new Date(now);
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      case 'custom':
        const customStart = this.customStartDate();
        if (!customStart) return trades;
        startDate = customStart;
        break;
      case 'all':
      default:
        return trades;
    }

    const endDate = range === 'custom' ? this.customEndDate() || now : now;

    return trades.filter(trade => {
      // For sold items, use sold_at date. For purchased items, use created_at date
      let tradeDate: Date;
      if (type === 'sold' && trade.contract.sold_at) {
        tradeDate = new Date(trade.contract.sold_at);
      } else {
        tradeDate = new Date(trade.created_at);
      }
      return tradeDate >= startDate && tradeDate <= endDate;
    });
  }

  private aggregateByDate<T extends { created_at: string; contract: { price: number; sold_at?: string } }>(
    trades: T[],
    type: 'sold' | 'purchased'
  ): ChartDataPoint[] {
    const dateMap = new Map<string, number>();

    trades.forEach(trade => {
      // For sold items, use the sold_at date. For purchased items, use created_at
      let date: Date;
      if (type === 'sold' && trade.contract.sold_at) {
        date = new Date(trade.contract.sold_at);
      } else {
        date = new Date(trade.created_at);
      }

      const dateStr = date.toISOString().split('T')[0];
      const currentValue = dateMap.get(dateStr) || 0;
      dateMap.set(dateStr, currentValue + this.centsToDollars(trade.contract.price));
    });

    return Array.from(dateMap.entries())
      .map(([date, value]) => ({ date, value }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  // Helper to convert cents to dollars
  private centsToDollars(cents: number): number {
    return cents / 100;
  }

  // Check if data is loaded
  hasData = computed(() => {
    return this.soldData() !== null || this.purchasedData() !== null;
  });

  hasBothDataSets = computed(() => {
    return this.soldData() !== null && this.purchasedData() !== null;
  });
}
