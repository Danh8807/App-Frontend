import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE } from '../config';
import { Student, StudentCreate, StudentUpdate } from '../models/models';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private http = inject(HttpClient);
  private base = `${API_BASE}/api/students`;

  getAll(): Observable<Student[]> {
    return this.http.get<Student[]>(`${this.base}/`);
  }

  getById(id: number): Observable<Student> {
    return this.http.get<Student>(`${this.base}/${id}`);
  }

  create(dto: StudentCreate): Observable<Student> {
    return this.http.post<Student>(`${this.base}/`, dto);
  }

  update(id: number, dto: StudentUpdate): Observable<Student> {
    return this.http.put<Student>(`${this.base}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
