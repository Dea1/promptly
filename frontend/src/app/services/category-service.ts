import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Category } from '../models/category.model';


@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private readonly httpClient = inject(HttpClient);
  private apiUrl = environment.apiUrl + 'categories';
  
  public getCategories() {
    return this.httpClient.get<Category[]>(this.apiUrl);
  }
}
