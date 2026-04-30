import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { PromptCard } from '../prompt-card/prompt-card';
import { toSignal } from '@angular/core/rxjs-interop';
import { PromptService } from '../../../services/prompt-service';
import { tap } from 'rxjs/internal/operators/tap';
import { ProgressSpinner } from 'primeng/progressspinner';

@Component({
  selector: 'app-prompt-list',
  imports: [PromptCard, ProgressSpinner],
  templateUrl: './prompt-list.html',
  styleUrl: './prompt-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PromptList {
  private readonly promptsService = inject(PromptService);

  protected readonly loading = signal(true);

  protected readonly prompts = toSignal(
    this.promptsService.getPrompts().pipe(tap(() => this.loading.set(false))),
    { initialValue: [] },
  );
}
