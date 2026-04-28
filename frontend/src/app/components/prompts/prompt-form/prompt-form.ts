import { Component, effect, inject, input } from '@angular/core';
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

@Component({
  selector: 'app-prompt-form',
  imports: [
    Card,
    InputText,
    Textarea,
    Select,
    ReactiveFormsModule,
    Button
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

  form = new FormGroup({
    title: new FormControl('', { validators: [Validators.required, Validators.maxLength(50)], nonNullable: true}),
    content: new FormControl('', { validators: [Validators.required], nonNullable: true }),
    categoryId: new FormControl(-1, { validators: [Validators.required, Validators.min(0)], nonNullable: true })
  });

  constructor() { 
    effect(()=> {
        const promptId = this.promptId();
        if (promptId) {
          this.promptService.getPrompt(promptId).subscribe(prompt => {
            this.form.patchValue({
              title: prompt.title,
              content: prompt.content,
              categoryId: prompt.category.id
            });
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

    if (promptId) { 
      this.promptService.updatePrompt(promptId, prompt).subscribe(() => { 
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Prompt updated successfully',
          detail: 'Your prompt has been updated.',
         });
        void this.router.navigate(['/']);
      })
    } else {
      this.promptService.createPrompt(prompt).subscribe(() => {
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Prompt created successfully',
          detail: 'Your prompt has been created.',
         });
        void this.router.navigate(['/']);
      });
    }
  }

  deletePrompt(): void {
    this.promptService.deletePrompt(this.promptId()!).subscribe(() => {
      this.messageService.add({ 
        severity: 'success', 
        summary: 'Prompt deleted successfully',
        detail: 'The prompt has been deleted.',
       });
      void this.router.navigate(['/']);
    });
  }
}
