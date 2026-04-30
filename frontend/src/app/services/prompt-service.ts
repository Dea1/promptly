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

  public getPrompts(): Observable<Prompt[]> {
    return this.httpClient.get<Prompt[]>(this.apiUrl);
  }

  public getPrompt(promptId: number): Observable<Prompt> {
    return this.httpClient.get<Prompt>(`${this.apiUrl}/${promptId}`);
  }

  public createPrompt(prompt: {
    title: string;
    content: string;
    categoryId: number;
  }): Observable<Prompt> {
    return this.httpClient.post<Prompt>(this.apiUrl, prompt);
  }

  public updatePrompt(
    promptId: number,
    prompt: { title: string; content: string; categoryId: number },
  ): Observable<Prompt> {
    return this.httpClient.put<Prompt>(`${this.apiUrl}/${promptId}`, prompt);
  }

  public deletePrompt(promptId: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.apiUrl}/${promptId}`);
  }

  public upvotePrompt(promptId: number): Observable<Prompt> {
    return this.httpClient.post<Prompt>(`${this.apiUrl}/${promptId}/upvote`, {});
  }

  public downvotePrompt(promptId: number): Observable<Prompt> {
    return this.httpClient.post<Prompt>(`${this.apiUrl}/${promptId}/downvote`, {});
  }
}
