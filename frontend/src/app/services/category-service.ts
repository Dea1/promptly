import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Category } from '../prompts/category.model';


@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  httpClient = inject(HttpClient);
  apiUrl = environment.apiUrl + 'categories';
  
  getCategories() {
    return this.httpClient.get<Category[]>(this.apiUrl);
  }
}
