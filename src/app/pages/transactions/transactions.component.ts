import { Component, OnInit } from '@angular/core';
import { TransactionService } from '../../services/transaction.service';
import { CategoryService } from '../../services/category.service';

@Component({
  selector: 'app-transactions',
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.css']
})
export class TransactionsComponent implements OnInit {

  transactions: any[] = [];
  categories: any[] = [];

  isLoading = false;
  errorMessage = '';
  successMessage = '';

  searchTerm = '';
  filterType = '';
  filterCategoryId = '';
  filterStartDate = '';
  filterEndDate = '';

  showEditModal = false;
  editingTransactionId: number | null = null;

  transactionTitle = '';
  transactionAmount: number | null = null;
  transactionType = 'EXPENSE';
  selectedCategoryId: number | null = null;
  transactionDate = '';
  transactionDescription = '';

  constructor(
    private transactionService: TransactionService,
    private categoryService: CategoryService
  ) { }

  ngOnInit(): void {
    this.loadTransactions();
    this.loadCategories();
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
        console.error(error);
        this.errorMessage = 'Failed to load transactions.';
        this.isLoading = false;
      }
    });
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (data) => {
        this.categories = data;
      },
      error: (error) => {
        console.error('Failed to load categories:', error);
      }
    });
  }

  get filteredTransactions(): any[] {
    return this.transactions.filter(transaction => {

      const title = (transaction.title || '').toLowerCase();
      const description = (transaction.description || '').toLowerCase();
      const search = this.searchTerm.toLowerCase().trim();

      const matchesSearch =
        title.includes(search) ||
        description.includes(search);

      const matchesType =
        !this.filterType ||
        transaction.type === this.filterType;

      const matchesCategory =
        !this.filterCategoryId ||
        String(transaction.category?.id) === this.filterCategoryId;

      const matchesStartDate =
        !this.filterStartDate ||
        transaction.transactionDate >= this.filterStartDate;

      const matchesEndDate =
        !this.filterEndDate ||
        transaction.transactionDate <= this.filterEndDate;

      return matchesSearch &&
        matchesType &&
        matchesCategory &&
        matchesStartDate &&
        matchesEndDate;
    });
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.filterType = '';
    this.filterCategoryId = '';
    this.filterStartDate = '';
    this.filterEndDate = '';
  }

  editTransaction(transaction: any): void {
    this.editingTransactionId = transaction.id;

    this.transactionTitle = transaction.title;
    this.transactionAmount = Number(transaction.amount);
    this.transactionType = transaction.type;
    this.selectedCategoryId = transaction.category?.id || null;
    this.transactionDate = transaction.transactionDate;
    this.transactionDescription = transaction.description || '';

    this.errorMessage = '';
    this.successMessage = '';

    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.editingTransactionId = null;
    this.resetForm();
  }

  updateTransaction(): void {
    this.errorMessage = '';

    if (
      !this.transactionTitle.trim() ||
      !this.transactionAmount ||
      this.transactionAmount <= 0 ||
      !this.selectedCategoryId ||
      !this.transactionDate
    ) {
      this.errorMessage = 'Please fill in all required fields correctly.';
      return;
    }

    if (this.editingTransactionId === null) {
      return;
    }

    const transaction = {
      title: this.transactionTitle.trim(),
      amount: this.transactionAmount,
      type: this.transactionType,
      description: this.transactionDescription,
      transactionDate: this.transactionDate,
      category: {
        id: this.selectedCategoryId
      }
    };

    this.transactionService.updateTransaction(
      this.editingTransactionId,
      transaction
    ).subscribe({
      next: () => {
        this.showEditModal = false;
        this.resetForm();

        this.successMessage = 'Transaction updated successfully!';
        this.loadTransactions();
      },
      error: (error) => {
        console.error('Update transaction error:', error);
        this.errorMessage =
          error.error?.message || 'Failed to update transaction.';
      }
    });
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
        console.error('Delete transaction error:', error);
        this.errorMessage =
          error.error?.message || 'Failed to delete transaction.';
      }
    });
  }

  resetForm(): void {
    this.transactionTitle = '';
    this.transactionAmount = null;
    this.transactionType = 'EXPENSE';
    this.selectedCategoryId = null;
    this.transactionDate = '';
    this.transactionDescription = '';
    this.editingTransactionId = null;
  }

}
