import { Component, effect, inject, signal } from '@angular/core';
import { NgOptimizedImage } from "@angular/common";
import { Button } from 'primeng/button';
import { Router, RouterLink } from "@angular/router";
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-navbar',
  imports: [NgOptimizedImage, Button, RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  authService = inject(AuthService);
  router = inject(Router);

  readonly DARK_MODE_KEY = 'dark-mode';
  isDark = signal(localStorage.getItem(this.DARK_MODE_KEY) === 'true');
  loggingOut = signal(false);

  constructor() {
    effect(() => {
      document.documentElement.classList.toggle('dark-mode', this.isDark());
      localStorage.setItem(this.DARK_MODE_KEY, String(this.isDark()));
    });
  }
  
  toggleDarkMode() {
    this.isDark.update(value => !value);
  }

  logout() {
    this.loggingOut.set(true);
    this.authService.logout().subscribe(() =>{
      void this.router.navigate(['/']);
      this.loggingOut.set(false);
    });
  }
}
