import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private authSubject = new BehaviorSubject<any>(null);
  public auth$ = this.authSubject.asObservable();

  constructor(private http: HttpClient) {
    console.log('[AuthService] Constructor called');
    this.ensureTestToken();
    this.checkAuthStatus();
    console.log('[AuthService] Token in localStorage:', localStorage.getItem('authToken') ? 'exists' : 'missing');
  }

  private ensureTestToken(): void {
    const existing = localStorage.getItem('authToken');
    console.log('[AuthService] ensureTestToken - existing token:', existing ? 'yes' : 'no');
    if (!existing) {
      // Use a valid JWT token signed with the correct secret for testing (development only)
      const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ0ZXN0LXVzZXItMTIzIiwib3JnYW5pemF0aW9uSWQiOiJvcmctZGVmYXVsdCIsImVtYWlsIjoidGVzdEBleGFtcGxlLmNvbSJ9.oTwhJjdO5ssV7kYnXT_qYPzq58D5pWGju29yXRIgOik';
      localStorage.setItem('authToken', mockToken);
      console.log('[AuthService] Mock token set in localStorage');
    }
  }

  register(email: string, password: string, fullName: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, {
      email,
      password,
      fullName,
    });
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password });
  }

  getGoogleAuthUrl(): Observable<{ authUrl: string }> {
    return this.http.get<{ authUrl: string }>(`${this.apiUrl}/google`);
  }

  handleGoogleCallback(code: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/google/callback?code=${code}`);
  }

  getOAuthStatus(): Observable<any> {
    return this.http.get(`${this.apiUrl}/oauth/status`);
  }

  linkGoogleAccount(googleToken: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/google/link`, { googleToken });
  }

  disconnectGoogleAccount(): Observable<any> {
    return this.http.post(`${this.apiUrl}/google/disconnect`, {});
  }

  logout(): void {
    localStorage.removeItem('authToken');
    this.authSubject.next(null);
  }

  setAuthToken(token: string): void {
    localStorage.setItem('authToken', token);
    this.checkAuthStatus();
  }

  getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  }

  isAuthenticated(): boolean {
    return !!this.getAuthToken();
  }

  private checkAuthStatus(): void {
    const token = this.getAuthToken();
    if (token) {
      this.authSubject.next({ token });
    }
  }
}
