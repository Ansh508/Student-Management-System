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
      <h2>Login</h2>
      <div class="card">
        <label>Email</label>
        <input [(ngModel)]="email" type="email" [disabled]="loading" />
        <label>Password</label>
        <input type="password" [(ngModel)]="password" [disabled]="loading" />
        <button (click)="submit()" [disabled]="loading || !isValid()">
          {{ loading ? 'Logging in...' : 'Login' }}
        </button>
        <p class="msg error" *ngIf="errorMsg">{{ errorMsg }}</p>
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
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  errorMsg = '';
  successMsg = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  isValid(): boolean {
    return this.email.trim().length > 0 && this.password.trim().length > 0;
  }

  submit() {
    this.errorMsg = '';
    this.successMsg = '';
    
    if (!this.email.trim()) {
      this.errorMsg = 'Email is required';
      return;
    }
    
    if (!this.isValidEmail(this.email)) {
      this.errorMsg = 'Please enter a valid email address';
      return;
    }
    
    if (!this.password.trim()) {
      this.errorMsg = 'Password is required';
      return;
    }

    this.loading = true;
    
    this.auth.login(this.email.trim(), this.password).subscribe({
      next: () => {
        this.loading = false;
        this.successMsg = 'Login successful! Redirecting...';
        setTimeout(() => {
          this.router.navigate(['/students']);
        }, 500);
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMsg = this.extractErrorMessage(err);
        console.error('Login error:', err);
      }
    });
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private extractErrorMessage(err: HttpErrorResponse): string {
    if (err.status === 401) {
      if (err.error && typeof err.error === 'string') {
        const errorLower = err.error.toLowerCase();
        if (errorLower.includes('password') || errorLower.includes('incorrect')) {
          return 'Incorrect password. Please check your password and try again.';
        }
        if (errorLower.includes('email') || errorLower.includes('user') || errorLower.includes('not found')) {
          return 'Email not registered. Please check your email or register first.';
        }
        return err.error;
      }
      if (err.error && err.error.message) {
        return err.error.message;
      }
      return 'Invalid email or password. Please check your credentials and try again.';
    }
    
    if (err.status === 404) {
      if (err.error && typeof err.error === 'string') {
        return err.error;
      }
      if (err.error && err.error.message) {
        return err.error.message;
      }
      return 'Email not found. This email is not registered. Please check your email or register first.';
    }
    
    if (err.status === 400) {
      if (Array.isArray(err.error)) {
        return err.error.join('\n');
      }
      if (err.error && typeof err.error === 'string') {
        const errorLower = err.error.toLowerCase();
        if (errorLower.includes('email')) {
          return 'Invalid email format. Please enter a valid email address.';
        }
        if (errorLower.includes('password')) {
          return 'Invalid password. Please check your password.';
        }
        return err.error;
      }
      if (err.error && err.error.message) {
        return err.error.message;
      }
      return 'Invalid request. Please check your email and password.';
    }
    
    if (err.status === 0 || !err.status) {
      return 'Unable to connect to server. Please check if the backend is running.';
    }
    
    if (err.error && typeof err.error === 'string') {
      return err.error;
    }
    if (err.error && err.error.message) {
      return err.error.message;
    }
    
    return err.message || 'Login failed. Please try again.';
  }
}
