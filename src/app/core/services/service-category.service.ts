import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ServiceCategory, CreateServiceCategoryDto } from '../models/service-category.model';
import { API_CONFIG } from '../config/environment.config';

@Injectable({ providedIn: 'root' })
export class ServiceCategoryService {
  private http = inject(HttpClient);
  private readonly apiUrl = API_CONFIG.endpoints.public;

  getAll(): Observable<ServiceCategory[]> {
    return this.http.get<ServiceCategory[]>(`${this.apiUrl}/service-categories`);
  }

  getById(id: string): Observable<ServiceCategory> {
    return this.http.get<ServiceCategory>(`${this.apiUrl}/service-categories/${id}`);
  }

  getActive(): Observable<ServiceCategory[]> {
    return this.http.get<ServiceCategory[]>(`${this.apiUrl}/service-categories`);
  }

  create(dto: CreateServiceCategoryDto): Observable<ServiceCategory> {
    return this.http.post<ServiceCategory>(`${this.apiUrl}/admin/service-categories`, dto);
  }

  update(id: string, dto: CreateServiceCategoryDto): Observable<ServiceCategory> {
    return this.http.put<ServiceCategory>(`${this.apiUrl}/admin/service-categories/${id}`, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/admin/service-categories/${id}`);
  }
}
