import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Appointment, CreateAppointmentDto } from '../models/appointment.model';
import { API_CONFIG } from '../config/environment.config';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private http = inject(HttpClient);
  private readonly apiUrl = API_CONFIG.endpoints.public;

  create(dto: CreateAppointmentDto): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.apiUrl}/appointments`, dto);
  }

  getByToken(token: string): Observable<Appointment> {
    return this.http.get<Appointment>(`${this.apiUrl}/appointments/token/${token}`);
  }

  cancel(token: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/appointments/token/${token}/cancel`, {});
  }

  // Admin endpoints
  getAll(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.apiUrl}/admin/appointments`);
  }

  getById(id: string): Observable<Appointment> {
    return this.http.get<Appointment>(`${this.apiUrl}/admin/appointments/${id}`);
  }

  confirm(id: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/admin/appointments/${id}/confirm`, {});
  }

  cancelAdmin(id: string, reason?: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/admin/appointments/${id}/cancel`, reason ? { cancellationReason: reason } : {});
  }

  complete(id: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/admin/appointments/${id}/complete`, {});
  }

  markAsNoShow(id: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/admin/appointments/${id}/no-show`, {});
  }
}
