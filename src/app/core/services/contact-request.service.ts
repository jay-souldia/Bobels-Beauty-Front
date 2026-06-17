import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ContactRequest, CreateContactRequestDto } from '../models/contact-request.model';
import { API_CONFIG } from '../config/environment.config';

@Injectable({ providedIn: 'root' })
export class ContactRequestService {
  private http = inject(HttpClient);
  private readonly apiUrl = API_CONFIG.endpoints.public;

  create(dto: CreateContactRequestDto): Observable<ContactRequest> {
    return this.http.post<ContactRequest>(`${this.apiUrl}/contact-requests`, dto);
  }

  // Admin endpoints
  getAll(): Observable<ContactRequest[]> {
    return this.http.get<ContactRequest[]>(`${this.apiUrl}/admin/contact-requests`);
  }

  getUnread(): Observable<ContactRequest[]> {
    return this.http.get<ContactRequest[]>(`${this.apiUrl}/admin/contact-requests/unread`);
  }

  markAsRead(id: string): Observable<ContactRequest> {
    return this.http.put<ContactRequest>(`${this.apiUrl}/admin/contact-requests/${id}/read`, {});
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/admin/contact-requests/${id}`);
  }
}
