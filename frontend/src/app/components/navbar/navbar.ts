import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { Button } from 'primeng/button';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { LabelsService } from '../../services/labels-service';

@Component({
  selector: 'app-navbar',
  imports: [NgOptimizedImage, Button, RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Navbar {
  private readonly router = inject(Router);
  protected readonly authService = inject(AuthService);
  protected readonly labelsService = inject(LabelsService);

  protected readonly DARK_MODE_KEY = 'dark-mode';
  protected readonly isDark = signal(localStorage.getItem(this.DARK_MODE_KEY) === 'true');
  protected readonly loggingOut = signal(false);

  constructor() {
    effect(() => {
      document.documentElement.classList.toggle('dark-mode', this.isDark());
      localStorage.setItem(this.DARK_MODE_KEY, String(this.isDark()));
    });
  }

  protected toggleDarkMode(): void {
    this.isDark.update((value) => !value);
  }

  protected logout(): void {
    this.loggingOut.set(true);
    this.authService.logout().subscribe(() => {
      void this.router.navigate(['/']);
      this.loggingOut.set(false);
    });
  }
}
