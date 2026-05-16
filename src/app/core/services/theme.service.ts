import { Injectable } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  isDark: boolean;

  constructor(@Inject(DOCUMENT) private doc: Document) {
    this.isDark = localStorage.getItem('sf_theme') === 'dark';
    this.applyTheme(this.isDark);
  }

  toggle(): void {
    this.isDark = !this.isDark;
    this.applyTheme(this.isDark);
    localStorage.setItem('sf_theme', this.isDark ? 'dark' : 'light');
  }

  private applyTheme(dark: boolean): void {
    if (dark) {
      this.doc.body.classList.add('dark-theme');
    } else {
      this.doc.body.classList.remove('dark-theme');
    }
  }
}