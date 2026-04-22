import { Component, inject } from '@angular/core';
import { Card } from 'primeng/card';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Textarea } from "primeng/textarea";
import { CategoryService } from '../../services/category-service';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Button } from "primeng/button";
import { PromptService } from '../../services/prompt-service';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-prompt-form',
  imports: [
    Card,
    InputText,
    Textarea,
    Select,
    ReactiveFormsModule,
    Button,
    RouterLink
],
  templateUrl: './prompt-form.html',
  styleUrl: './prompt-form.scss',
})
export class PromptForm {
  categoryService = inject(CategoryService);
  promptService = inject(PromptService);
  router = inject(Router);

  categories = toSignal(this.categoryService.getCategories());

  form = new FormGroup({
    title: new FormControl('', { nonNullable: true }),
    content: new FormControl('', { nonNullable: true }),
    categoryId: new FormControl(-1, { nonNullable: true })
  });

  submit(): void {
    const prompt = this.form.getRawValue();
    this.promptService.createPrompt(prompt).subscribe(() => {
      void this.router.navigate(['/']);
    });
  }
}
