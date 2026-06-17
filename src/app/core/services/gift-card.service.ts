import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GiftCard, CreateGiftCardDto, UpdateGiftCardDto } from '../models/gift-card.model';
import { API_CONFIG } from '../config/environment.config';

@Injectable({ providedIn: 'root' })
export class GiftCardService {
  private http = inject(HttpClient);
  private readonly apiUrl = API_CONFIG.endpoints.public;

  getAll(): Observable<GiftCard[]> {
    return this.http.get<GiftCard[]>(`${this.apiUrl}/gift-cards`);
  }

  getById(id: string): Observable<GiftCard> {
    return this.http.get<GiftCard>(`${this.apiUrl}/gift-cards/${id}`);
  }

  // Admin endpoints
  getAllAdmin(): Observable<GiftCard[]> {
    return this.http.get<GiftCard[]>(`${this.apiUrl}/admin/gift-cards`);
  }

  create(dto: CreateGiftCardDto): Observable<GiftCard> {
    return this.http.post<GiftCard>(`${this.apiUrl}/admin/gift-cards`, dto);
  }

  update(id: string, dto: UpdateGiftCardDto): Observable<GiftCard> {
    return this.http.put<GiftCard>(`${this.apiUrl}/admin/gift-cards/${id}`, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/admin/gift-cards/${id}`);
  }
}
