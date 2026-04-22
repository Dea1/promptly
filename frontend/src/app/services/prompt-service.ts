import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Prompt } from '../prompts/prompt.model';
import { Observable } from 'rxjs/internal/Observable';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PromptService {
  httpClient = inject(HttpClient);
  apiUrl = environment.apiUrl + 'prompts/';

  getPrompts(): Observable<Prompt[]> {
    return this.httpClient.get<Prompt[]>(this.apiUrl);
  }

  createPrompt(prompt: { title: string; content: string; categoryId: number }): Observable<Prompt> {
    return this.httpClient.post<Prompt>(this.apiUrl, prompt);
  }
}