import { Component, inject, signal } from '@angular/core';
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
  isDark = signal(false);
  
  toggleDarkMode() {
    this.isDark.update(value => !value);
    document.documentElement.classList.toggle('dark-mode', this.isDark());
  }

  logout() {
    this.authService.logout().subscribe(() =>{
      void this.router.navigate(['/']);
    });
  }
}
