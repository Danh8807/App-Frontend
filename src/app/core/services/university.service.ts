import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE } from '../config';
import { University, UniversityCreate, UniversityUpdate } from '../models/models';

@Injectable({ providedIn: 'root' })
export class UniversityService {
  private http = inject(HttpClient);
  private base = `${API_BASE}/api/universities`;

  getAll(): Observable<University[]> {
    return this.http.get<University[]>(`${this.base}/`);
  }

  getById(id: number): Observable<University> {
    return this.http.get<University>(`${this.base}/${id}`);
  }

  create(dto: UniversityCreate): Observable<University> {
    return this.http.post<University>(`${this.base}/`, dto);
  }

  update(id: number, dto: UniversityUpdate): Observable<University> {
    return this.http.put<University>(`${this.base}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
