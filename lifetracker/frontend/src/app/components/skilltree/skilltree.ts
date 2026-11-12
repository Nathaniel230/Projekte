import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SkillService, SkillCategory, Skill } from '../../services/skill.service';

@Component({
  // Angular 22 nutzt standardmässig OnPush. Eager + zone.js: Die Anzeige aktualisiert sich
  // automatisch, sobald z.B. eine HTTP-Antwort ankommt.
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-skilltree',
  imports: [CommonModule, FormsModule],
  templateUrl: './skilltree.html',
  styleUrl: './skilltree.scss',
})
export class Skilltree implements OnInit {
  view: 'categories' | 'skills' = 'categories';
  selectedCategory: SkillCategory | null = null;
  searchTerm = '';

  constructor(public svc: SkillService) {}

  ngOnInit(): void {
    this.svc.loadCategories().subscribe();
  }

  openCategory(cat: SkillCategory): void {
    this.selectedCategory = cat;
    this.searchTerm = '';
    this.svc.loadSkills(cat.id).subscribe(() => {
      this.view = 'skills';
    });
  }

  toggleSkill(skillId: number): void {
    this.svc.toggleSkill(skillId).subscribe();
  }

  get filteredSkills(): Skill[] {
    if (!this.searchTerm.trim()) return this.svc.skills;
    const term = this.searchTerm.toLowerCase();
    return this.svc.skills.filter(s => s.name.toLowerCase().includes(term));
  }

  get completedInCategory(): number {
    return this.svc.skills.filter(s => s.completed).length;
  }

  getProgress(cat: SkillCategory): number {
    if (cat.total === 0) return 0;
    return Math.round((cat.completed / cat.total) * 100);
  }

  backToCategories(): void {
    this.view = 'categories';
    this.svc.loadCategories().subscribe();
  }
}
