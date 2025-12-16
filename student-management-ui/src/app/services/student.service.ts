import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface Student {
  id: number;
  name: string;
  class: string;
  section: string;
}

@Injectable({ providedIn: 'root' })
export class StudentService {
  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<Student[]>(`${environment.apiBaseUrl}/api/Students`);
  }

  getById(id: number) {
    return this.http.get<Student>(`${environment.apiBaseUrl}/api/Students/${id}`);
  }

  create(payload: Omit<Student, 'id'>) {
    return this.http.post<Student>(`${environment.apiBaseUrl}/api/Students`, payload);
  }

  update(id: number, payload: Omit<Student, 'id'>) {
    return this.http.put(`${environment.apiBaseUrl}/api/Students/${id}`, payload);
  }

  delete(id: number) {
    return this.http.delete(`${environment.apiBaseUrl}/api/Students/${id}`);
  }
}
