import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { LoginRequest, LoginResponse, RegisterRequest, User } from '../models/auth.model';
import { API_CONFIG } from '../config/environment.config';

const TOKEN_KEY = 'token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private readonly apiUrl = API_CONFIG.endpoints.auth;

  private tokenSignal = signal<string | null>(null);
  private currentUserSignal = signal<User | null>(null);

  currentUser = this.currentUserSignal.asReadonly();

  isAuthenticated = computed(() => !!this.tokenSignal());

  isAdmin = computed(() => this.currentUserSignal()?.role === 'Admin');

  constructor() {
    // Restaure l'état d'authentification depuis le token persistant (refresh de page).
    const stored = localStorage.getItem(TOKEN_KEY);
    if (stored && !this.isTokenExpired(stored)) {
      this.tokenSignal.set(stored);
      this.currentUserSignal.set(this.userFromToken(stored));
    } else if (stored) {
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, request).pipe(
      tap(response => {
        localStorage.setItem(TOKEN_KEY, response.token);
        this.tokenSignal.set(response.token);
        this.currentUserSignal.set({
          id: '',
          email: response.email,
          firstName: response.firstName,
          lastName: response.lastName,
          role: response.role
        });
      })
    );
  }

  register(request: RegisterRequest): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/register`, request);
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.tokenSignal.set(null);
    this.currentUserSignal.set(null);
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

  // ── Décodage JWT ────────────────────────────────────────────────────────────

  /** Décode le payload (claims) d'un JWT. Retourne null si le token est malformé. */
  private decodeToken(token: string): Record<string, any> | null {
    try {
      const payload = token.split('.')[1];
      const base64  = payload.replace(/-/g, '+').replace(/_/g, '/');
      const json    = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
          .join('')
      );
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  private isTokenExpired(token: string): boolean {
    const claims = this.decodeToken(token);
    if (!claims?.['exp']) return true;
    return Date.now() >= claims['exp'] * 1000;
  }

  /** Reconstruit l'utilisateur à partir des claims du token (refresh de page). */
  private userFromToken(token: string): User | null {
    const c = this.decodeToken(token);
    if (!c) return null;

    // Les claims .NET utilisent des URI longues ; on gère aussi les noms courts.
    const role =
      c['role'] ??
      c['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ?? '';
    const email =
      c['email'] ??
      c['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ?? '';
    const id =
      c['nameid'] ??
      c['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ?? '';
    const fullName =
      c['unique_name'] ??
      c['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ?? '';

    const [firstName, ...rest] = String(fullName).split(' ');

    return {
      id: String(id),
      email: String(email),
      firstName: firstName ?? '',
      lastName: rest.join(' '),
      // Un compte peut avoir plusieurs rôles (tableau) : on prend Admin en priorité.
      role: Array.isArray(role) ? (role.includes('Admin') ? 'Admin' : role[0] ?? '') : String(role)
    };
  }
}
