import { Component, signal } from '@angular/core';
import { PromptList } from "./prompts/prompt-list/prompt-list";
import { Navbar } from "./navbar/navbar";

@Component({
  selector: 'app-root',
  imports: [PromptList, Navbar],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('frontend');
}
