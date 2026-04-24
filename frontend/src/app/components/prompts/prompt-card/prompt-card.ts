import { Component, input } from '@angular/core';
import { Button } from 'primeng/button';
import { Textarea } from 'primeng/textarea';
import { Tag } from 'primeng/tag';
import { Card } from 'primeng/card';
import { RouterLink } from "@angular/router";
import { Prompt } from '../../../models/prompt.model';

@Component({
  selector: 'app-prompt-card',
  imports: [Button, Textarea, Tag, Card, RouterLink],
  templateUrl: './prompt-card.html',
  styleUrl: './prompt-card.scss',
})
export class PromptCard {
  prompt = input.required<Prompt>();

  copyToClipboard(): void {
    void navigator.clipboard.writeText(this.prompt().content);
  }
}
