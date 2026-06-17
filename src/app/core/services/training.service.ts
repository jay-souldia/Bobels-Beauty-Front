import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Training, CreateTrainingDto, UpdateTrainingDto } from '../models/training.model';
import { API_CONFIG } from '../config/environment.config';

@Injectable({ providedIn: 'root' })
export class TrainingService {
  private http = inject(HttpClient);
  private readonly apiUrl = API_CONFIG.endpoints.public;

  getAll(): Observable<Training[]> {
    return this.http.get<Training[]>(`${this.apiUrl}/trainings`);
  }

  getAllAdmin(): Observable<Training[]> {
    return this.http.get<Training[]>(`${this.apiUrl}/admin/trainings`);
  }

  getById(id: string): Observable<Training> {
    return this.http.get<Training>(`${this.apiUrl}/trainings/${id}`);
  }

  getUpcoming(): Observable<Training[]> {
    return this.http.get<Training[]>(`${this.apiUrl}/trainings/upcoming`);
  }

  // Admin endpoints
  create(dto: CreateTrainingDto): Observable<Training> {
    return this.http.post<Training>(`${this.apiUrl}/admin/trainings`, dto);
  }

  update(id: string, dto: UpdateTrainingDto): Observable<Training> {
    return this.http.put<Training>(`${this.apiUrl}/admin/trainings/${id}`, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/admin/trainings/${id}`);
  }
}
