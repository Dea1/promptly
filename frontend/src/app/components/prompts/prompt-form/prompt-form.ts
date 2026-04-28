import { Component, effect, inject, input, signal } from '@angular/core';
import { Card } from 'primeng/card';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Textarea } from "primeng/textarea";
;
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from "primeng/button";

import { Router } from '@angular/router';
import { CategoryService } from '../../../services/category-service';
import { PromptService } from '../../../services/prompt-service';
import { MessageService } from 'primeng/api';
import { ProgressSpinner } from "primeng/progressspinner";

@Component({
  selector: 'app-prompt-form',
  imports: [
    Card,
    InputText,
    Textarea,
    Select,
    ReactiveFormsModule,
    Button,
    ProgressSpinner
],
  templateUrl: './prompt-form.html',
  styleUrl: './prompt-form.scss',
})
export class PromptForm {
  categoryService = inject(CategoryService);
  promptService = inject(PromptService);
  messageService = inject(MessageService);
  router = inject(Router);

  categories = toSignal(this.categoryService.getCategories());
  promptId = input<number>();
  submitting = signal(false);
  deleting = signal(false);
  loading = signal(false);

  form = new FormGroup({
    title: new FormControl('', { validators: [Validators.required, Validators.maxLength(50)], nonNullable: true}),
    content: new FormControl('', { validators: [Validators.required], nonNullable: true }),
    categoryId: new FormControl(-1, { validators: [Validators.required, Validators.min(0)], nonNullable: true })
  });

  constructor() { 
    effect(()=> {
        const promptId = this.promptId();
        if (promptId) {
          this.loading.set(true);
          this.promptService.getPrompt(promptId).subscribe(prompt => {
            this.form.patchValue({
              title: prompt.title,
              content: prompt.content,
              categoryId: prompt.category.id
            });
            this.loading.set(false);
          });
        }
    })
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    const prompt = this.form.getRawValue();
    const promptId = this.promptId();
    this.submitting.set(true);
    if (promptId) { 
      this.promptService.updatePrompt(promptId, prompt).subscribe(() => { 
        void this.router.navigate(['/']);
        this.submitting.set(false);
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Prompt updated successfully',
          detail: 'Your prompt has been updated.',
        });
      })
    } else {
      this.promptService.createPrompt(prompt).subscribe(() => {
        void this.router.navigate(['/']);
        this.submitting.set(false);
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Prompt created successfully',
          detail: 'Your prompt has been created.',
         });
      });
    }
  }

  deletePrompt(): void {
    this.deleting.set(true);
    this.promptService.deletePrompt(this.promptId()!).subscribe(() => {
      void this.router.navigate(['/']);
      this.deleting.set(false);
      this.messageService.add({ 
        severity: 'success', 
        summary: 'Prompt deleted successfully',
        detail: 'The prompt has been deleted.',
      });
    });
  }
}
