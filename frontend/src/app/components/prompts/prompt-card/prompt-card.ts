import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { Button } from 'primeng/button';
import { Textarea } from 'primeng/textarea';
import { Tag } from 'primeng/tag';
import { Card } from 'primeng/card';
import { Router, RouterLink } from '@angular/router';
import { Prompt } from '../../../models/prompt.model';
import { AuthService } from '../../../services/auth-service';
import { PromptService } from '../../../services/prompt-service';
import { MessageService } from 'primeng/api';
import { from } from 'rxjs';
import { LabelsService } from '../../../services/labels-service';

@Component({
  selector: 'app-prompt-card',
  imports: [Button, Textarea, Tag, Card, RouterLink],
  templateUrl: './prompt-card.html',
  styleUrl: './prompt-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PromptCard {
  private readonly authService = inject(AuthService);
  private readonly promptService = inject(PromptService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);
  protected readonly labelsService = inject(LabelsService);

  readonly prompt = input.required<Prompt>();

  protected readonly voting = signal(false);

  protected readonly score = linkedSignal(() => this.prompt().score);
  protected readonly userVote = linkedSignal(() =>
    this.authService.currentUser()?.id ? this.prompt().userVote : null,
  );

  protected readonly canEdit = computed(() => {
    const currentUser = this.authService.currentUser();
    return currentUser && this.prompt().author.id === currentUser.id;
  });

  protected copyToClipboard(): void {
    from(navigator.clipboard.writeText(this.prompt().content)).subscribe(() => {
      this.messageService.add({
        severity: 'success',
        summary: 'Prompt copied to clipboard',
        detail: 'You can now paste it anywhere you like!',
      });
    });
  }

  protected upvote(): void {
    if (!this.authService.currentUser()) {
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

  protected downvote(): void {
    if (!this.authService.currentUser()) {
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
