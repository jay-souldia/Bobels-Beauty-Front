import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Service, CreateServiceDto, UpdateServiceDto, AvailableSlot } from '../models/service.model';
import { API_CONFIG } from '../config/environment.config';

@Injectable({ providedIn: 'root' })
export class ServiceService {
  private http = inject(HttpClient);
  private readonly apiUrl = API_CONFIG.endpoints.public;

  getAll(): Observable<Service[]> {
    return this.http.get<Service[]>(`${this.apiUrl}/services`);
  }

  getAllAdmin(): Observable<Service[]> {
    return this.http.get<Service[]>(`${this.apiUrl}/admin/services`);
  }

  getById(id: string): Observable<Service> {
    return this.http.get<Service>(`${this.apiUrl}/services/${id}`);
  }

  getByCategory(categoryId: string): Observable<Service[]> {
    return this.http.get<Service[]>(`${this.apiUrl}/services/category/${categoryId}`);
  }

  getAvailableSlots(serviceId: string, date: string, employeeId?: string): Observable<AvailableSlot[]> {
    let params = new HttpParams().set('date', date);
    if (employeeId) params = params.set('employeeId', employeeId);
    return this.http.get<AvailableSlot[]>(`${this.apiUrl}/services/${serviceId}/availability`, { params });
  }

  create(dto: CreateServiceDto): Observable<Service> {
    return this.http.post<Service>(`${this.apiUrl}/admin/services`, dto);
  }

  update(id: string, dto: UpdateServiceDto): Observable<Service> {
    return this.http.put<Service>(`${this.apiUrl}/admin/services/${id}`, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/admin/services/${id}`);
  }
}
