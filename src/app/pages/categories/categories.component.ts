import { Component, OnInit } from '@angular/core';
import { CategoryService } from '../../services/category.service';

@Component({
  selector: 'app-categories',
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.css']
})
export class CategoriesComponent implements OnInit {

  categories: any[] = [];

  newCategory = {
    name: '',
    type: 'EXPENSE'
  };

  editingCategoryId: number | null = null;

  successMessage = '';
  errorMessage = '';

  constructor(
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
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

  getCategoriesByType(type: string): any[] {
    return this.categories.filter(
      category => category.type === type
    );
  }

  addCategory(): void {

    this.successMessage = '';
    this.errorMessage = '';

    if (!this.newCategory.name.trim()) {
      this.errorMessage = 'Please enter a category name.';
      return;
    }

    const categoryData = {
      name: this.newCategory.name.trim(),
      type: this.newCategory.type
    };

    this.categoryService.createCategory(categoryData).subscribe({
      next: () => {
        this.successMessage = 'Category added successfully!';

        this.resetForm();
        this.loadCategories();
      },
      error: (error) => {
        console.error('Failed to add category:', error);
        this.errorMessage =
          error.error?.message || 'Failed to add category.';
      }
    });
  }

  editCategory(category: any): void {

    this.editingCategoryId = category.id;

    this.newCategory = {
      name: category.name,
      type: category.type
    };

    this.successMessage = '';
    this.errorMessage = '';

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  updateCategory(): void {

    this.successMessage = '';
    this.errorMessage = '';

    if (!this.newCategory.name.trim()) {
      this.errorMessage = 'Please enter a category name.';
      return;
    }

    if (this.editingCategoryId === null) {
      return;
    }

    const categoryData = {
      name: this.newCategory.name.trim(),
      type: this.newCategory.type
    };

    this.categoryService.updateCategory(
      this.editingCategoryId,
      categoryData
    ).subscribe({
      next: () => {
        this.successMessage = 'Category updated successfully!';

        this.resetForm();
        this.loadCategories();
      },
      error: (error) => {
        console.error('Failed to update category:', error);
        this.errorMessage =
          error.error?.message || 'Failed to update category.';
      }
    });
  }

  deleteCategory(category: any): void {

    const confirmed = confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';

    this.categoryService.deleteCategory(category.id).subscribe({
      next: () => {
        this.successMessage = 'Category deleted successfully!';

        if (this.editingCategoryId === category.id) {
          this.resetForm();
        }

        this.loadCategories();
      },
      error: (error) => {
        console.error('Failed to delete category:', error);
        this.errorMessage =
          error.error?.message || 'Failed to delete category.';
      }
    });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  resetForm(): void {

    this.newCategory = {
      name: '',
      type: 'EXPENSE'
    };

    this.editingCategoryId = null;
  }

}
