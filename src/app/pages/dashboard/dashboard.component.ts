import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TransactionService } from '../../services/transaction.service';
import { CategoryService } from '../../services/category.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {

  user: any = null;
  transactions: any[] = [];
  categories: any[] = [];

  transactionTitle = '';
  transactionAmount: number | null = null;
  transactionType = 'EXPENSE';
  selectedCategoryId: number | null = null;
  transactionDate = new Date().toISOString().split('T')[0];
  transactionDescription = '';

  editingTransactionId: number | null = null;

  // Search and Filters
  searchTerm = '';
  filterType = 'ALL';
  filterCategoryId: number | null = null;
  filterStartDate = '';
  filterEndDate = '';

  successMessage = '';
  errorMessage = '';

  totalIncome = 0;
  totalExpenses = 0;
  totalBalance = 0;
  totalSavings = 0;

  constructor(
    private authService: AuthService,
    private transactionService: TransactionService,
    private categoryService: CategoryService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe({
      next: (data) => {
        this.user = data;
        this.loadTransactions();
        this.loadCategories();
      },
      error: () => {
        this.router.navigate(['/login']);
      }
    });
  }

  loadTransactions(): void {
    this.transactionService.getAllTransactions().subscribe({
      next: (data) => {
        this.transactions = data;
        this.calculateSummary();

        console.log('Transactions:', data);
      },
      error: (error) => {
        console.error('Failed to load transactions:', error);
      }
    });
  }

  // Search and Filter Logic
  get filteredTransactions(): any[] {
    return this.transactions.filter(transaction => {

      const matchesSearch =
        transaction.title.toLowerCase().includes(
          this.searchTerm.toLowerCase().trim()
        );

      const matchesType =
        this.filterType === 'ALL' ||
        transaction.type === this.filterType;

      const matchesCategory =
        this.filterCategoryId === null ||
        transaction.category?.id === Number(this.filterCategoryId);

      const matchesStartDate =
        !this.filterStartDate ||
        transaction.transactionDate >= this.filterStartDate;

      const matchesEndDate =
        !this.filterEndDate ||
        transaction.transactionDate <= this.filterEndDate;

      return (
        matchesSearch &&
        matchesType &&
        matchesCategory &&
        matchesStartDate &&
        matchesEndDate
      );
    });
  }

  calculateSummary(): void {
    this.totalIncome = 0;
    this.totalExpenses = 0;

    this.transactions.forEach(transaction => {
      const amount = Number(transaction.amount);

      if (transaction.type === 'INCOME') {
        this.totalIncome += amount;
      } else if (transaction.type === 'EXPENSE') {
        this.totalExpenses += amount;
      }
    });

    this.totalBalance = this.totalIncome - this.totalExpenses;
    this.totalSavings = this.totalBalance;
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (data) => {
        this.categories = data;
        console.log('Categories:', data);
      },
      error: (error) => {
        console.error('Failed to load categories:', error);
      }
    });
  }

  createTransaction(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (
      !this.transactionTitle.trim() ||
      !this.transactionAmount ||
      this.transactionAmount <= 0 ||
      !this.selectedCategoryId ||
      !this.transactionDate
    ) {
      this.errorMessage = 'Please fill in all required fields correctly';
      return;
    }

    const transaction = {
      title: this.transactionTitle,
      amount: this.transactionAmount,
      type: this.transactionType,
      description: this.transactionDescription,
      transactionDate: this.transactionDate,
      category: {
        id: this.selectedCategoryId
      }
    };

    if (this.editingTransactionId !== null) {

      this.transactionService.updateTransaction(
        this.editingTransactionId,
        transaction
      ).subscribe({
        next: () => {
          this.successMessage = 'Transaction updated successfully!';

          this.resetForm();
          this.loadTransactions();
        },
        error: (error) => {
          this.errorMessage =
            error.error?.message || 'Failed to update transaction';

          console.error('Update transaction error:', error);
        }
      });

    } else {

      this.transactionService.createTransaction(transaction).subscribe({
        next: () => {
          this.successMessage = 'Transaction added successfully!';

          this.resetForm();
          this.loadTransactions();
        },
        error: (error) => {
          this.errorMessage =
            error.error?.message || 'Failed to add transaction';

          console.error('Create transaction error:', error);
        }
      });

    }
  }

  editTransaction(transaction: any): void {
    this.editingTransactionId = transaction.id;

    this.transactionTitle = transaction.title;
    this.transactionAmount = Number(transaction.amount);
    this.transactionType = transaction.type;
    this.selectedCategoryId = transaction.category?.id;
    this.transactionDate = transaction.transactionDate;
    this.transactionDescription = transaction.description || '';

    this.successMessage = '';
    this.errorMessage = '';

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  resetForm(): void {
    this.transactionTitle = '';
    this.transactionAmount = null;
    this.transactionType = 'EXPENSE';
    this.selectedCategoryId = null;
    this.transactionDate = new Date().toISOString().split('T')[0];
    this.transactionDescription = '';
    this.editingTransactionId = null;
  }

  cancelEdit(): void {
    this.resetForm();
    this.successMessage = '';
    this.errorMessage = '';
  }

  deleteTransaction(id: number): void {
    const confirmed = confirm(
      'Are you sure you want to delete this transaction?'
    );

    if (!confirmed) {
      return;
    }

    this.transactionService.deleteTransaction(id).subscribe({
      next: () => {
        this.successMessage = 'Transaction deleted successfully!';
        this.errorMessage = '';

        this.loadTransactions();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Failed to delete transaction';

        this.successMessage = '';

        console.error('Delete transaction error:', error);
      }
    });
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Logout failed', error);
      }
    });
  }
}
