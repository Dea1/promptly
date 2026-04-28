import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { Button } from 'primeng/button';
import { Textarea } from 'primeng/textarea';
import { Tag } from 'primeng/tag';
import { Card } from 'primeng/card';
import { Router, RouterLink } from "@angular/router";
import { Prompt } from '../../../models/prompt.model';
import { AuthService } from '../../../services/auth-service';
import { PromptService } from '../../../services/prompt-service';
import { MessageService } from 'primeng/api';
import { from } from 'rxjs';

@Component({
  selector: 'app-prompt-card',
  imports: [Button, Textarea, Tag, Card, RouterLink],
  templateUrl: './prompt-card.html',
  styleUrl: './prompt-card.scss',
})
export class PromptCard {
  authService = inject(AuthService);
  promptService = inject(PromptService);
  messageService = inject(MessageService);
  router = inject(Router);
  
  prompt = input.required<Prompt>();
  voting = signal(false);

  score = linkedSignal(() => this.prompt().score);
  userVote = linkedSignal(() => this.authService.currentUser()?.id ? this.prompt().userVote : null);

  canEdit = computed(() => {
    const currentUser = this.authService.currentUser();
    return currentUser && this.prompt().author.id === currentUser.id;
  });

  copyToClipboard(): void {
    from(navigator.clipboard.writeText(this.prompt().content)).subscribe(() => {
      this.messageService.add({
        severity: 'success',
        summary: 'Prompt copied to clipboard',
        detail: 'You can now paste it anywhere you like!',
      });
    });
  }

  upvote(): void {
    if  (!this.authService.currentUser()) {
      void this.router.navigate(['/auth']);
      return;
    }
    this.voting.set(true);
    this.promptService.upvotePrompt(this.prompt().id).subscribe((updatedPrompt) => {
      this.score.set(updatedPrompt.score);
      this.userVote.set(updatedPrompt.userVote);
      this.voting.set(false);
    });
  }

  downvote(): void {
    if  (!this.authService.currentUser()) {
      void this.router.navigate(['/auth']);
      return;
    }
    this.voting.set(true);
    this.promptService.downvotePrompt(this.prompt().id).subscribe((updatedPrompt) => {
      this.score.set(updatedPrompt.score);
      this.userVote.set(updatedPrompt.userVote);
      this.voting.set(false);
    });
  }
}
