import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { tap, map, catchError, timeout } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'auth_token';
  private emailKey = 'auth_email';

  constructor(private http: HttpClient) {}

  register(email: string, password: string): Observable<string> {
    const url = `${environment.apiBaseUrl}/api/Auth/register`;
    const body = { email, password };
    
    console.log('=== REGISTRATION REQUEST ===');
    console.log('URL:', url);
    console.log('Method: POST');
    console.log('Body:', { email, password: '***' });
    console.log('Environment API URL:', environment.apiBaseUrl);
    
    return this.http.post<any>(url, body, { 
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      })
    }).pipe(
      timeout(10000),
      map((response: any) => {
        console.log('=== REGISTRATION SUCCESS ===');
        console.log('Response:', response);
        console.log('Response type:', typeof response);
        
        if (typeof response === 'string') {
          return response;
        }
        if (response && response.message) {
          return response.message;
        }
        return 'Registration successful';
      }),
      catchError((error: any) => {
        console.error('=== REGISTRATION ERROR ===');
        console.error('Full error:', error);
        console.error('Error status:', error.status);
        console.error('Error statusText:', error.statusText);
        console.error('Error message:', error.message);
        console.error('Error name:', error.name);
        console.error('Error URL:', error.url);
        console.error('Error error (raw):', error.error);
        console.error('Error error (stringified):', JSON.stringify(error.error, null, 2));
        
        if (Array.isArray(error.error)) {
          console.error('Error is an array with', error.error.length, 'items:');
          error.error.forEach((err: any, index: number) => {
            console.error(`  [${index}]:`, err);
          });
        }
        
        let errorMessage = 'Registration failed';
        
        if (error.message && (error.message.includes('CORS') || error.message.includes('Access-Control'))) {
          errorMessage = 'CORS Error: Backend needs to allow requests from http://localhost:4200\n\nAdd this to your ASP.NET Core Program.cs:\nbuilder.Services.AddCors(options => {\n  options.AddPolicy("AllowAngular", policy => {\n    policy.WithOrigins("http://localhost:4200")\n          .AllowAnyHeader()\n          .AllowAnyMethod();\n  });\n});\n\nAnd use: app.UseCors("AllowAngular");';
        }
        else if (error.message && (error.message.includes('certificate') || error.message.includes('SSL') || error.message.includes('NET::ERR_CERT') || error.message.includes('ERR_CERT'))) {
          errorMessage = 'SSL Certificate Error:\n\nOption 1: Trust the certificate\n- Click "Advanced" in browser\n- Click "Proceed to localhost"\n\nOption 2: Use HTTP instead\n- Change environment.ts to: apiBaseUrl: "http://localhost:5185"';
        }
        else if (error.name === 'TimeoutError' || error.message?.includes('timeout')) {
          errorMessage = `Request Timeout:\n\n1. Is backend running on ${environment.apiBaseUrl}?\n2. Check Swagger UI is accessible\n3. Verify the URL in environment.ts matches your backend`;
        }
        else if (error.status === 404) {
          errorMessage = `404 Not Found:\n\nEndpoint not found: ${url}\n\nCheck:\n1. Backend is running\n2. URL is correct (should be /api/Auth/register)\n3. Controller route matches`;
        }
        else if (error.status === 400) {
          console.error('400 Error details:', JSON.stringify(error.error, null, 2));
          
          let backendError = 'Invalid request data';
          
          if (Array.isArray(error.error)) {
            backendError = error.error.map((err: any) => {
              if (typeof err === 'string') return err;
              if (err.message) return err.message;
              if (err.errors && Array.isArray(err.errors)) {
                return err.errors.join(', ');
              }
              return JSON.stringify(err);
            }).join('\n');
          }
          else if (error.error && typeof error.error === 'object') {
            if (error.error.errors) {
              const errors: string[] = [];
              Object.keys(error.error.errors).forEach(key => {
                const fieldErrors = error.error.errors[key];
                if (Array.isArray(fieldErrors)) {
                  fieldErrors.forEach((err: string) => {
                    errors.push(`${key}: ${err}`);
                  });
                } else {
                  errors.push(`${key}: ${fieldErrors}`);
                }
              });
              backendError = errors.join('\n');
            } else if (error.error.message) {
              backendError = error.error.message;
            } else if (typeof error.error === 'string') {
              backendError = error.error;
            } else {
              backendError = JSON.stringify(error.error);
            }
          } else if (typeof error.error === 'string') {
            backendError = error.error;
          }
          
          errorMessage = `Validation Error:\n\n${backendError}\n\nPlease check:\n1. Email format is valid\n2. Password meets requirements (min 6 characters)\n3. All required fields are provided`;
        }
        else if (error.status === 500) {
          const backendError = error.error?.message || error.error || 'Server error';
          errorMessage = `Server Error: ${backendError}\n\nCheck backend logs for details`;
        }
        else if (!error.status || error.status === 0) {
          errorMessage = `Network Error:\n\nCannot connect to: ${url}\n\nCheck:\n1. Backend server is running\n2. URL in environment.ts: ${environment.apiBaseUrl}\n3. CORS is configured\n4. Try HTTP if using HTTPS (or vice versa)\n5. Check browser console (F12) for details`;
        }
        else {
          const backendError = error.error?.message || error.error || error.message || 'Unknown error';
          errorMessage = `Error ${error.status}: ${backendError}`;
        }
        
        const httpError = new HttpErrorResponse({
          error: errorMessage,
          status: error.status || 0,
          statusText: error.statusText || 'Error',
          url: error.url || url
        });
        
        return throwError(() => httpError);
      })
    );
  }

  login(email: string, password: string) {
    const url = `${environment.apiBaseUrl}/api/Auth/login`;
    const body = { email, password };
    
    console.log('=== LOGIN REQUEST ===');
    console.log('URL:', url);
    console.log('Body:', { email, password: '***' });
    
    return this.http.post<any>(url, body).pipe(
      tap(res => {
        console.log('=== LOGIN SUCCESS ===');
        console.log('Response:', res);
        if (res && res.token) {
          localStorage.setItem(this.tokenKey, res.token);
          localStorage.setItem(this.emailKey, res.email || email);
        }
      }),
      catchError((error: any) => {
        console.error('=== LOGIN ERROR ===');
        console.error('Full error:', error);
        console.error('Error status:', error.status);
        console.error('Error statusText:', error.statusText);
        console.error('Error error (raw):', error.error);
        console.error('Error error (stringified):', JSON.stringify(error.error, null, 2));
        
        let errorMessage = 'Login failed';
        
        if (error.status === 401) {
          if (Array.isArray(error.error)) {
            errorMessage = error.error.join('\n');
          } else if (error.error && typeof error.error === 'string') {
            errorMessage = error.error;
          } else if (error.error && error.error.message) {
            errorMessage = error.error.message;
          } else if (error.error && error.error.error) {
            errorMessage = error.error.error;
          } else {
            errorMessage = 'Invalid email or password. Please check your credentials.';
          }
        }
        else if (error.status === 400) {
          if (Array.isArray(error.error)) {
            errorMessage = error.error.join('\n');
          } else if (error.error && typeof error.error === 'string') {
            errorMessage = error.error;
          } else if (error.error && error.error.message) {
            errorMessage = error.error.message;
          } else {
            errorMessage = 'Invalid request. Please check your email and password format.';
          }
        }
        else if (error.status === 404) {
          if (error.error && typeof error.error === 'string') {
            errorMessage = error.error;
          } else if (error.error && error.error.message) {
            errorMessage = error.error.message;
          } else {
            errorMessage = 'Email not found. Please check your email or register first.';
          }
        }
        else if (error.error) {
          if (typeof error.error === 'string') {
            errorMessage = error.error;
          } else if (error.error.message) {
            errorMessage = error.error.message;
          } else if (error.error.error) {
            errorMessage = error.error.error;
          }
        }
        
        const detailedError = new HttpErrorResponse({
          error: errorMessage,
          status: error.status || 0,
          statusText: error.statusText || 'Error',
          url: error.url || url
        });
        
        return throwError(() => detailedError);
      })
    );
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.emailKey);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getEmail(): string | null {
    return localStorage.getItem(this.emailKey);
  }
}
