import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Prompt } from '../models/prompt.model';
import { Observable } from 'rxjs/internal/Observable';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PromptService {
  private readonly httpClient = inject(HttpClient);
  private apiUrl = environment.apiUrl + 'prompts';

  getPrompts(): Observable<Prompt[]> {
    return this.httpClient.get<Prompt[]>(this.apiUrl);
  }

  getPrompt(promptId: number): Observable<Prompt> {
    return this.httpClient.get<Prompt>(`${this.apiUrl}/${promptId}`);
  }

  createPrompt(prompt: {
    title: string;
    content: string;
    categoryId: number;
  }): Observable<Prompt> {
    return this.httpClient.post<Prompt>(this.apiUrl, prompt);
  }

  updatePrompt(
    promptId: number,
    prompt: { title: string; content: string; categoryId: number },
  ): Observable<Prompt> {
    return this.httpClient.put<Prompt>(`${this.apiUrl}/${promptId}`, prompt);
  }

  deletePrompt(promptId: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.apiUrl}/${promptId}`);
  }

  upvotePrompt(promptId: number): Observable<Prompt> {
    return this.httpClient.post<Prompt>(`${this.apiUrl}/${promptId}/upvote`, {});
  }

  downvotePrompt(promptId: number): Observable<Prompt> {
    return this.httpClient.post<Prompt>(`${this.apiUrl}/${promptId}/downvote`, {});
  }
}
