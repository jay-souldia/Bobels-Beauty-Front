import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Review, CreateReviewDto } from '../models/review.model';
import { API_CONFIG } from '../config/environment.config';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private http = inject(HttpClient);
  private readonly apiUrl = API_CONFIG.endpoints.public;

  submit(dto: CreateReviewDto): Observable<Review> {
    return this.http.post<Review>(`${this.apiUrl}/reviews`, dto);
  }

  getByEntity(entityType: string, entityId: string): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.apiUrl}/reviews/${entityType}/${entityId}`);
  }

  // Admin endpoints
  getAll(): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.apiUrl}/admin/reviews`);
  }

  getPending(): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.apiUrl}/admin/reviews/pending`);
  }

  approve(id: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/admin/reviews/${id}/approve`, {});
  }

  reject(id: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/admin/reviews/${id}/reject`, {});
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/admin/reviews/${id}`);
  }
}
