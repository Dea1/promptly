import { Component } from '@angular/core';
import { Prompt } from '../prompt.model';
import { PromptCard } from "../prompt-card/prompt-card";

@Component({
  selector: 'app-prompt-list',
  imports: [PromptCard],
  templateUrl: './prompt-list.html',
  styleUrl: './prompt-list.scss',
})
export class PromptList {
   prompts: Prompt[] = [{
    "id": 2,
    "title": "Post LinkedIn engageant",
    "description": "Génère un post LinkedIn engageant pour partager une idée ou une leçon apprise.",
    "content": "Écris un post LinkedIn court (150–200 mots) qui :\n\n- commence par une accroche question ou chiffre\n- partage une idée concrète ou une leçon apprise\n- se termine par un call-to-action (question ou invitation à commenter)\n\nTon professionnel mais humain.",
    "score": 1,
    "createdAt": "2025-01-20T14:30:00.000Z",
    "category": {
      "id": 2,
      "name": "Posts LinkedIn"
    },
    "author": {
      "id": 2,
      "username": "alice"
    },
    "userVote": null
  }];
}
