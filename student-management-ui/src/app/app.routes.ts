import { Routes } from '@angular/router';
import { AuthGuard } from './auth/auth.guard';
import { RegisterComponent } from './pages/register.component';
import { LoginComponent } from './pages/login.component';
import { StudentsComponent } from './pages/students.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'students' },
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'students', component: StudentsComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: 'students' }
];
