import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { InputText } from 'primeng/inputtext';
import { Password } from 'primeng/password';
import { AuthService } from '../../../services/auth-service';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { LabelsService } from '../../../services/labels-service';

@Component({
  selector: 'app-auth-form',
  imports: [Card, ReactiveFormsModule, Button, Password, InputText],
  templateUrl: './auth-form.html',
  styleUrl: './auth-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush ,
})
export class AuthForm {
  private readonly authSercvice = inject(AuthService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);
  protected readonly labelsService = inject(LabelsService);
  protected readonly mode = signal<'login' | 'register'>('login');
  protected readonly submitting = signal(false);

  protected authForm = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
  });

  toggleMode(): void {
    this.mode.update((value) => (value === 'login' ? 'register' : 'login'));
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
    this.authSercvice.login(username, password).subscribe({
      next: () => {
        this.submitting.set(false);
        void this.router.navigate(['/']);
      },
      error: () => {
        this.submitting.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Login failed',
          detail: 'Please check your credentials and try again.',
        });
      },
    });
  }

  register(username: string, password: string): void {
    this.authSercvice.register(username, password).subscribe(() => {
      void this.router.navigate(['/']);
      this.submitting.set(false);
    });
  }
}
