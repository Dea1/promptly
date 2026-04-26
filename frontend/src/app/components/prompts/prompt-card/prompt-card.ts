import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { Button } from 'primeng/button';
import { Textarea } from 'primeng/textarea';
import { Tag } from 'primeng/tag';
import { Card } from 'primeng/card';
import { Router, RouterLink } from "@angular/router";
import { Prompt } from '../../../models/prompt.model';
import { AuthService } from '../../../services/auth-service';
import { PromptService } from '../../../services/prompt-service';

@Component({
  selector: 'app-prompt-card',
  imports: [Button, Textarea, Tag, Card, RouterLink],
  templateUrl: './prompt-card.html',
  styleUrl: './prompt-card.scss',
})
export class PromptCard {
  authService = inject(AuthService);
  promptService = inject(PromptService);
  router = inject(Router);
  
  prompt = input.required<Prompt>();

  score = linkedSignal(() => this.prompt().score);
  userVote = linkedSignal(() => this.authService.currentUser()?.id ? this.prompt().userVote : null);

  canEdit = computed(() => {
    const currentUser = this.authService.currentUser();
    return currentUser && this.prompt().author.id === currentUser.id;
  });

  copyToClipboard(): void {
    void navigator.clipboard.writeText(this.prompt().content);
  }

  upvote(): void {
    if  (!this.authService.currentUser()) {
      void this.router.navigate(['/auth']);
      return;
    }
    this.promptService.upvotePrompt(this.prompt().id).subscribe((updatedPrompt) => {
      this.score.set(updatedPrompt.score);
      this.userVote.set(updatedPrompt.userVote);
    });
  }

  downvote(): void {
    if  (!this.authService.currentUser()) {
      void this.router.navigate(['/auth']);
      return;
    }
    this.promptService.downvotePrompt(this.prompt().id).subscribe((updatedPrompt) => {
      this.score.set(updatedPrompt.score);
      this.userVote.set(updatedPrompt.userVote);
    });
  }
}
