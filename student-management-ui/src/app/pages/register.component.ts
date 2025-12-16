import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="center-page">
    <div class="wrap">
      <h2>Register</h2>
      <div class="card">
        <label>Email</label>
        <input [(ngModel)]="email" type="email" [disabled]="loading" />
        <label>Password</label>
        <input type="password" [(ngModel)]="password" (input)="onPasswordChange()" [disabled]="loading" />
        <small style="font-size: 0.85em; color: #666; margin-top: -4px;">
          Must be at least 6 characters and contain at least one digit (0-9)
        </small>
        <p class="password-error" *ngIf="passwordValidationError && password.length > 0">
          {{ passwordValidationError }}
        </p>
        <button (click)="submit()" [disabled]="loading || !isValid()">
          {{ loading ? 'Registering...' : 'Register' }}
        </button>
        <p class="msg error" *ngIf="errorMsg" [innerHTML]="formatErrorMessage(errorMsg)"></p>
        <p class="msg success" *ngIf="successMsg">{{ successMsg }}</p>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .card {
      max-width: 360px;
      padding: 12px;
      border: 1px solid #333;
      border-radius: 8px;
      display: grid;
      gap: 8px;
    }
    .msg {
      opacity: 0.9;
      margin: 8px 0 0 0;
      padding: 8px;
      border-radius: 4px;
    }
    .msg.error {
      color: #d32f2f;
      background-color: #ffebee;
      white-space: pre-wrap;
      word-wrap: break-word;
    }
    .msg.success {
      color: #2e7d32;
      background-color: #e8f5e9;
    }
    button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .password-error {
      color: #d32f2f;
      font-size: 0.85em;
      margin: -4px 0 0 0;
      padding: 4px 0;
    }
  `]
})
export class RegisterComponent {
  email = '';
  password = '';
  errorMsg = '';
  successMsg = '';
  passwordValidationError = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  isValid(): boolean {
    return this.email.trim().length > 0 && this.isPasswordValid(this.password);
  }

  isPasswordValid(password: string): boolean {
    if (password.length < 6) return false;
    return /\d/.test(password);
  }

  onPasswordChange() {
    if (this.password.length === 0) {
      this.passwordValidationError = '';
      return;
    }
    
    if (this.password.length < 6) {
      this.passwordValidationError = 'Password must be at least 6 characters long';
    } else if (!/\d/.test(this.password)) {
      this.passwordValidationError = 'Password must contain at least one digit (0-9)';
    } else {
      this.passwordValidationError = '';
    }
  }

  submit() {
    this.errorMsg = '';
    this.successMsg = '';
    this.passwordValidationError = '';
    
    if (!this.email.trim()) {
      this.errorMsg = 'Email is required';
      return;
    }
    
    if (!this.isValidEmail(this.email)) {
      this.errorMsg = 'Please enter a valid email address';
      return;
    }
    
    if (this.password.length < 6) {
      this.errorMsg = 'Password must be at least 6 characters long';
      this.passwordValidationError = 'Password must be at least 6 characters long';
      return;
    }
    
    if (!/\d/.test(this.password)) {
      this.errorMsg = 'Password must contain at least one digit (0-9)';
      this.passwordValidationError = 'Password must contain at least one digit (0-9)';
      return;
    }

    this.loading = true;
    
    console.log('Attempting registration with:', { email: this.email.trim() });
    
    let timeoutId: any = setTimeout(() => {
      if (this.loading) {
        this.loading = false;
        this.errorMsg = 'Request timed out. Please check if the backend server is running and accessible.';
        subscription.unsubscribe();
      }
    }, 35000);
    
    const subscription = this.auth.register(this.email.trim(), this.password).subscribe({
      next: (res: string) => {
        console.log('Registration successful:', res);
        this.loading = false;
        this.successMsg = res || 'Registration successful!';
        if (timeoutId) clearTimeout(timeoutId);
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
        subscription.unsubscribe();
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMsg = this.extractErrorMessage(err);
        if (timeoutId) clearTimeout(timeoutId);
        console.error('Registration error:', {
          status: err.status,
          statusText: err.statusText,
          error: err.error,
          message: err.message,
          url: err.url
        });
        subscription.unsubscribe();
      }
    });
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  formatErrorMessage(msg: string): string {
    return msg.replace(/\n/g, '<br>');
  }

  private extractErrorMessage(err: HttpErrorResponse): string {
    if (err.error && typeof err.error === 'string') {
      return err.error;
    }
    
    if (Array.isArray(err.error)) {
      return err.error.map((e: any) => {
        if (typeof e === 'string') return e;
        if (e.message) return e.message;
        return JSON.stringify(e);
      }).join('\n');
    }
    
    if (err.error && typeof err.error === 'object') {
      if (err.error.errors) {
        const errors: string[] = [];
        Object.keys(err.error.errors).forEach(key => {
          const fieldErrors = err.error.errors[key];
          if (Array.isArray(fieldErrors)) {
            fieldErrors.forEach((e: string) => errors.push(`${key}: ${e}`));
          } else {
            errors.push(`${key}: ${fieldErrors}`);
          }
        });
        return errors.join('\n');
      }
      if (err.error.message) {
        return err.error.message;
      }
    }
    
    if (err.error && err.error.error) {
      return err.error.error;
    }
    if (err.message) {
      return err.message;
    }
    return err.statusText || 'Registration failed. Please check browser console (F12) for details.';
  }
}
