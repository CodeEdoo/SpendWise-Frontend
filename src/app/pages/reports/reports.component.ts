import { Component, OnInit } from '@angular/core';
import { TransactionService } from '../../services/transaction.service';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent implements OnInit {

  transactions: any[] = [];

  isLoading = false;
  errorMessage = '';

  selectedPeriod = 'ALL';

  startDate = '';
  endDate = '';

  constructor(
    private transactionService: TransactionService
  ) { }

  ngOnInit(): void {
    this.loadTransactions();
  }

  loadTransactions(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.transactionService.getAllTransactions().subscribe({
      next: (data) => {
        this.transactions = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load reports:', error);
        this.errorMessage = 'Failed to load report data.';
        this.isLoading = false;
      }
    });
  }

  get isInvalidDateRange(): boolean {
    return this.selectedPeriod === 'CUSTOM' &&
      !!this.startDate &&
      !!this.endDate &&
      this.startDate > this.endDate;
  }

  get filteredTransactions(): any[] {
    const today = new Date();

    if (this.isInvalidDateRange) {
      return [];
    }

    return this.transactions.filter(transaction => {

      const transactionDate = transaction.transactionDate;

      if (this.selectedPeriod === 'MONTH') {
        const date = new Date(transactionDate + 'T00:00:00');

        return date.getMonth() === today.getMonth() &&
          date.getFullYear() === today.getFullYear();
      }

      if (this.selectedPeriod === 'YEAR') {
        const date = new Date(transactionDate + 'T00:00:00');

        return date.getFullYear() === today.getFullYear();
      }

      if (this.selectedPeriod === 'CUSTOM') {
        const matchesStartDate =
          !this.startDate || transactionDate >= this.startDate;

        const matchesEndDate =
          !this.endDate || transactionDate <= this.endDate;

        return matchesStartDate && matchesEndDate;
      }

      return true;
    });
  }

  get totalIncome(): number {
    return this.filteredTransactions
      .filter(t => t.type === 'INCOME')
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }

  get totalExpenses(): number {
    return this.filteredTransactions
      .filter(t => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }

  get netBalance(): number {
    return this.totalIncome - this.totalExpenses;
  }

  get totalTransactions(): number {
    return this.filteredTransactions.length;
  }

  get expenseCategories(): any[] {
    const expenses = this.filteredTransactions.filter(
      t => t.type === 'EXPENSE'
    );

    const categoryMap = new Map<string, number>();

    expenses.forEach(transaction => {
      const categoryName = transaction.category?.name || 'Other';
      const currentAmount = categoryMap.get(categoryName) || 0;

      categoryMap.set(
        categoryName,
        currentAmount + Number(transaction.amount)
      );
    });

    return Array.from(categoryMap.entries())
      .map(([name, amount]) => ({
        name,
        amount,
        percentage: this.totalExpenses > 0
          ? (amount / this.totalExpenses) * 100
          : 0
      }))
      .sort((a, b) => b.amount - a.amount);
  }

  get monthlyComparison(): any[] {
    const today = new Date();

    let start: Date;
    let end: Date;

    if (this.isInvalidDateRange) {
      return [];
    }

    if (this.selectedPeriod === 'YEAR') {

      start = new Date(today.getFullYear(), 0, 1);
      end = new Date(today.getFullYear(), 11, 1);

    } else if (this.selectedPeriod === 'MONTH') {

      start = new Date(today.getFullYear(), today.getMonth(), 1);
      end = new Date(today.getFullYear(), today.getMonth(), 1);

    } else if (
      this.selectedPeriod === 'CUSTOM' &&
      this.startDate &&
      this.endDate
    ) {

      start = new Date(this.startDate + 'T00:00:00');
      end = new Date(this.endDate + 'T00:00:00');

      start = new Date(start.getFullYear(), start.getMonth(), 1);
      end = new Date(end.getFullYear(), end.getMonth(), 1);

    } else {

      start = new Date(today.getFullYear(), today.getMonth() - 5, 1);
      end = new Date(today.getFullYear(), today.getMonth(), 1);

    }

    const months = [];

    for (
      let date = new Date(start);
      date <= end;
      date.setMonth(date.getMonth() + 1)
    ) {

      const monthTransactions = this.filteredTransactions.filter(t => {
        const transactionDate = new Date(
          t.transactionDate + 'T00:00:00'
        );

        return transactionDate.getMonth() === date.getMonth() &&
          transactionDate.getFullYear() === date.getFullYear();
      });

      const income = monthTransactions
        .filter(t => t.type === 'INCOME')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const expenses = monthTransactions
        .filter(t => t.type === 'EXPENSE')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      months.push({
        name: date.toLocaleString('en-US', {
          month: 'short',
          year: 'numeric'
        }),
        income,
        expenses
      });
    }

    return months;
  }

  get maxMonthlyAmount(): number {
    const amounts = this.monthlyComparison.flatMap(month => [
      month.income,
      month.expenses
    ]);

    return Math.max(...amounts, 1);
  }

  exportToCSV(): void {

    if (this.isInvalidDateRange) {
      return;
    }

    const data = this.filteredTransactions;

    if (data.length === 0) {
      alert('There are no transactions to export.');
      return;
    }

    const headers = [
      'Date',
      'Title',
      'Type',
      'Category',
      'Amount',
      'Description'
    ];

    const escapeCSV = (value: any): string => {
      const text = String(value ?? '');
      return '"' + text.replace(/"/g, '""') + '"';
    };

    const rows = data.map(transaction => [
      transaction.transactionDate,
      transaction.title,
      transaction.type,
      transaction.category?.name || 'Other',
      transaction.amount,
      transaction.description || ''
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map(row => row.map(escapeCSV).join(','))
    ].join('\r\n');

    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = this.getExportFileName();

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  getExportFileName(): string {
    let periodName = 'all-time';

    if (this.selectedPeriod === 'MONTH') {
      periodName = 'this-month';
    } else if (this.selectedPeriod === 'YEAR') {
      periodName = 'this-year';
    } else if (this.selectedPeriod === 'CUSTOM') {
      periodName = `custom-${this.startDate || 'start'}-to-${this.endDate || 'end'}`;
    }

    return `SpendWise-Report-${periodName}.csv`;
  }

  resetDateRange(): void {
    this.startDate = '';
    this.endDate = '';
  }

}
