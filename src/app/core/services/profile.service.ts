import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE } from '../config';
import { Profile, ProfileUpsert } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private http = inject(HttpClient);
  private base = `${API_BASE}/api/profile`;

  /**
   * Lấy profile của user đang đăng nhập.
   * Backend trả 204 (không có body) nếu user chưa tạo profile,
   * khi đó Angular trả về null.
   */
  getMine(): Observable<Profile | null> {
    return this.http.get<Profile | null>(`${this.base}/`);
  }

  /** Tạo mới hoặc cập nhật profile của chính mình. */
  save(dto: ProfileUpsert): Observable<Profile> {
    return this.http.put<Profile>(`${this.base}/`, dto);
  }
}
