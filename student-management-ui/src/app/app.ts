import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <main class="wrap">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`.wrap{padding:16px}`]
})
export class AppComponent {}
