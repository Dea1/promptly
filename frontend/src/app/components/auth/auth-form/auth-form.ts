import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { InputText } from 'primeng/inputtext';
import { Password } from 'primeng/password';

@Component({
  selector: 'app-auth-form',
  imports: [Card, ReactiveFormsModule, Button, Password, InputText],
  templateUrl: './auth-form.html',
  styleUrl: './auth-form.scss',
})
export class AuthForm {
  mode = signal<'login' | 'register'>('login');
  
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
    // Handle login logic here
  }

  register(username: string, password: string): void {
    // Handle registration logic here
  }
}
