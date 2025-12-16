import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';

@Component({
  standalone: true,
  selector: 'app-navbar',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
  <nav class="nav">
    <a routerLink="/" class="brand">Student Management</a>

    <div class="links">
      <a routerLink="/students" routerLinkActive="active" *ngIf="auth.isLoggedIn()">Students</a>
      <a routerLink="/register" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" *ngIf="!auth.isLoggedIn()">Register</a>
      <a routerLink="/login" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" *ngIf="!auth.isLoggedIn()">Login</a>

      <span *ngIf="auth.isLoggedIn()" class="user">{{auth.getEmail()}}</span>
      <button *ngIf="auth.isLoggedIn()" (click)="logout()">Logout</button>
    </div>
  </nav>
  `,
  styles: [`
    .nav{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid #333}
    .brand{font-weight:700;text-decoration:none}
    .links{display:flex;gap:12px;align-items:center}
    button{padding:6px 10px;cursor:pointer}
    .user{opacity:0.8}
  `]
})
export class NavbarComponent {
  constructor(public auth: AuthService) {}
  logout(){ this.auth.logout(); location.href = '/login'; }
}
