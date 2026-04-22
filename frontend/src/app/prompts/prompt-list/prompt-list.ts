import { Component, inject} from '@angular/core';

import { PromptCard } from "../prompt-card/prompt-card";
import { PromptService } from '../../services/prompt-service';

import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-prompt-list',
  imports: [PromptCard],
  templateUrl: './prompt-list.html',
  styleUrl: './prompt-list.scss',
})
export class PromptList {
  promptsService = inject(PromptService);

  prompts = toSignal(this.promptsService.getPrompts(), { initialValue: [] }); 
}   
