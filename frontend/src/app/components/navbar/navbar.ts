import { Component, inject, signal } from '@angular/core';
import { NgOptimizedImage } from "@angular/common";
import { Button } from 'primeng/button';
import { RouterLink } from "@angular/router";
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-navbar',
  imports: [NgOptimizedImage, Button, RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  isDark = signal(false);
  authService = inject(AuthService);
  
  toggleDarkMode() {
    this.isDark.update(value => !value);
    document.documentElement.classList.toggle('dark-mode', this.isDark());
  }
}
