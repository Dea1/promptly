import { inject, Injectable, signal } from '@angular/core';
import { PrimeNG } from 'primeng/config';

@Injectable({
  providedIn: 'root',
})
export class LabelsService {
  private readonly primeNGConfig = inject(PrimeNG);

  readonly title = signal('Promptly');

  // Auth / form
  readonly login = signal('Login');
  readonly register = signal('Register');
  readonly username = signal('Username');
  readonly password = signal('Password');
  readonly logout = signal('Logout');
  readonly connection = signal('Connection');
  readonly createAccount = signal('Create an account');
  readonly logIn = signal('Log in');

  // Buttons / actions
  readonly add = signal('Add');
  readonly edit = signal('Edit');
  readonly copy = signal('Copy');
  readonly delete = signal('Delete');
  readonly cancel = signal('Cancel');
  readonly update = signal('Update');
  readonly create = signal('Create');

  // Form validation messages
  readonly usernameRequired = signal('The username is required');
  readonly passwordRequired = signal('The password is required');
  readonly passwordMin = signal(
    'The password is required and must be at least 6 characters long',
  );
  readonly titleRequired = signal('Title is required and must be less than 50 characters.');
  readonly contentRequired = signal('Content is required.');
  readonly categoryRequired = signal('Category is required.');

  // Form
  readonly titleLabel = signal('Title');
  readonly contentLabel = signal('Content');
  readonly categoryLabel = signal('Category');

  // Prompt card
  readonly like = signal('Like');
  readonly unlike = signal('Unlike');
  readonly hello = signal('Hello,');

  applyPrimeTranslations(translations: Record<string, string>): void {
    this.primeNGConfig.setTranslation(translations);
  }
}
