import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PromptList } from "./prompts/prompt-list/prompt-list";

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, PromptList],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('frontend');
}
