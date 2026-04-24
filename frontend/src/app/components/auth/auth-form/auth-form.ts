import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { InputText } from 'primeng/inputtext';
import { Password } from 'primeng/password';
import { AuthService } from '../../../services/auth-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-auth-form',
  imports: [Card, ReactiveFormsModule, Button, Password, InputText],
  templateUrl: './auth-form.html',
  styleUrl: './auth-form.scss',
})
export class AuthForm {
  mode = signal<'login' | 'register'>('login');
  authSercvice = inject(AuthService);
  router = inject(Router);
  
  authForm = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)]
    })
  });

  toggleMode(): void {
    this.mode.update(value => value === 'login' ? 'register' : 'login');
  }

  submit(): void {
    this.authForm.markAllAsTouched();
    if (this.authForm.invalid) {
      return;
    }

    const { username, password } = this.authForm.getRawValue();
    if (this.mode() === 'login') {
      this.login(username, password);
    } else {
      this.register(username, password);
    }
  }

  login(username: string, password: string): void {
    this.authSercvice.login(username, password).subscribe(() => {
      void this.router.navigate(['/']);
    });
  }

  register(username: string, password: string): void {
    this.authSercvice.register(username, password).subscribe(() => {
      void this.router.navigate(['/']);
    });
  }
}
