import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FinanceService, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../services/finance.service';

@Component({
  // Angular 22 nutzt standardmässig OnPush. Eager + zone.js: Die Anzeige aktualisiert sich
  // automatisch, sobald z.B. eine HTTP-Antwort ankommt.
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-finance',
  imports: [CommonModule, FormsModule],
  templateUrl: './finance.html',
  styleUrl: './finance.scss',
})
export class Finance implements OnInit {
  showAddForm = false;
  showAddSaving = false;

  currentMonth = new Date().toISOString().slice(0, 7);

  newType: 'income' | 'expense' = 'expense';
  newAmount = 0;
  newCategory = '';
  newDescription = '';
  newDate = new Date().toISOString().split('T')[0];

  newSavingName = '';
  newSavingTarget = 0;
  newSavingIcon = '💰';
  savingIcons = ['💰', '🏠', '🚗', '✈️', '📱', '🎓', '💻', '🎮', '👗', '🏥'];

  editingSavingId: number | null = null;
  editSavingAmount = 0;

  expenseCategories = EXPENSE_CATEGORIES;
  incomeCategories = INCOME_CATEGORIES;

  constructor(public svc: FinanceService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.svc.loadMonth(this.currentMonth).subscribe();
    this.svc.loadSavings().subscribe();
  }

  get categories(): string[] {
    return this.newType === 'expense' ? this.expenseCategories : this.incomeCategories;
  }

  get monthLabel(): string {
    const [y, m] = this.currentMonth.split('-');
    const months = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
    return `${months[parseInt(m) - 1]} ${y}`;
  }

  prevMonth(): void {
    const d = new Date(this.currentMonth + '-01');
    d.setMonth(d.getMonth() - 1);
    this.currentMonth = d.toISOString().slice(0, 7);
    this.svc.loadMonth(this.currentMonth).subscribe();
  }

  nextMonth(): void {
    const d = new Date(this.currentMonth + '-01');
    d.setMonth(d.getMonth() + 1);
    this.currentMonth = d.toISOString().slice(0, 7);
    this.svc.loadMonth(this.currentMonth).subscribe();
  }

  openAddForm(): void {
    this.newType = 'expense';
    this.newAmount = 0;
    this.newCategory = this.expenseCategories[0];
    this.newDescription = '';
    this.newDate = new Date().toISOString().split('T')[0];
    this.showAddForm = true;
  }

  onTypeChange(): void {
    this.newCategory = this.categories[0];
  }

  saveTransaction(): void {
    if (this.newAmount <= 0 || !this.newCategory) return;
    this.svc.addTransaction({
      amount: this.newAmount, type: this.newType, category: this.newCategory,
      description: this.newDescription, transaction_date: this.newDate,
    }).subscribe(() => {
      this.showAddForm = false;
      this.svc.loadMonth(this.currentMonth).subscribe();
    });
  }

  deleteTransaction(id: number): void {
    this.svc.deleteTransaction(id).subscribe();
  }

  saveSavingsGoal(): void {
    if (!this.newSavingName.trim() || this.newSavingTarget <= 0) return;
    this.svc.addSavingsGoal(this.newSavingName.trim(), this.newSavingTarget, this.newSavingIcon).subscribe(() => {
      this.showAddSaving = false;
      this.newSavingName = '';
      this.newSavingTarget = 0;
      this.svc.loadSavings().subscribe();
    });
  }

  startEditSaving(goal: any): void {
    this.editingSavingId = goal.id;
    this.editSavingAmount = goal.current_amount;
  }

  saveEditSaving(goal: any): void {
    this.svc.updateSavingsAmount(goal.id, this.editSavingAmount).subscribe(() => {
      this.editingSavingId = null;
    });
  }

  deleteSaving(id: number): void {
    this.svc.deleteSavingsGoal(id).subscribe();
  }

  getSavingsProgress(goal: any): number {
    if (goal.target_amount <= 0) return 0;
    return Math.min(100, Math.round((goal.current_amount / goal.target_amount) * 100));
  }

  getMaxExpense(): number {
    const cats = this.svc.getExpensesByCategory();
    return cats.length > 0 ? cats[0].amount : 1;
  }
}
