import { inject, Injectable, signal } from '@angular/core';
import { PrimeNG } from 'primeng/config';

@Injectable({
  providedIn: 'root',
})
export class LabelsService {
  private readonly primeNGConfig = inject(PrimeNG);

  public readonly title = signal('Promptly');

  // Auth / form
  public readonly login = signal('Login');
  public readonly register = signal('Register');
  public readonly username = signal('Username');
  public readonly password = signal('Password');
  public readonly logout = signal('Logout');
  public readonly connection = signal('Connection');
  public readonly createAccount = signal('Create an account');
  public readonly logIn = signal('Log in');

  // Buttons / actions
  public readonly add = signal('Add');
  public readonly edit = signal('Edit');
  public readonly copy = signal('Copy');
  public readonly delete = signal('Delete');
  public readonly cancel = signal('Cancel');
  public readonly update = signal('Update');
  public readonly create = signal('Create');

  // Form validation messages
  public readonly usernameRequired = signal('The username is required');
  public readonly passwordRequired = signal('The password is required');
  public readonly passwordMin = signal(
    'The password is required and must be at least 6 characters long',
  );
  public readonly titleRequired = signal('Title is required and must be less than 50 characters.');
  public readonly contentRequired = signal('Content is required.');
  public readonly categoryRequired = signal('Category is required.');

  // Form
  public readonly titleLabel = signal('Title');
  public readonly contentLabel = signal('Content');
  public readonly categoryLabel = signal('Category');

  // Prompt card
  public readonly like = signal('Like');
  public readonly unlike = signal('Unlike');
  public readonly hello = signal('Hello,');

  applyPrimeTranslations(translations: Record<string, any>) {
    this.primeNGConfig.setTranslation(translations);
  }
}
