import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order, CreateOrderDto, UpdateOrderStatusDto } from '../models/order.model';
import { API_CONFIG } from '../config/environment.config';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private readonly apiUrl = API_CONFIG.endpoints.public;

  create(dto: CreateOrderDto): Observable<Order> {
    return this.http.post<Order>(`${this.apiUrl}/orders`, dto);
  }

  getByCustomer(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/orders/my-orders`);
  }

  getById(id: string): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/orders/${id}`);
  }

  // Admin endpoints
  getAll(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/admin/orders`);
  }

  getByIdAdmin(id: string): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/admin/orders/${id}`);
  }

  updateStatus(id: string, dto: UpdateOrderStatusDto): Observable<Order> {
    return this.http.put<Order>(`${this.apiUrl}/admin/orders/${id}/status`, dto);
  }
}
