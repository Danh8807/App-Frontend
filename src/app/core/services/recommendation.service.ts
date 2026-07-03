import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE } from '../config';
import { RecommendationRequest, RecommendationResponse } from '../models/models';

/**
 * NOTE: The backend has a RecommendationService registered in DI, but no
 * endpoint is currently mapped for it. This service targets the path below;
 * once you map it in StudyAbroadEndpoints.cs (e.g.
 *   app.MapPost("/api/recommendations", async (RecommendationRequestDto dto,
 *       IRecommendationService svc) => Results.Ok(await svc.GetRecommendationsAsync(dto)))
 * ) this will work without changes here.
 */
@Injectable({ providedIn: 'root' })
export class RecommendationService {
  private http = inject(HttpClient);
  private base = `${API_BASE}/api/recommendations`;

  getRecommendations(req: RecommendationRequest): Observable<RecommendationResponse> {
    return this.http.post<RecommendationResponse>(`${this.base}`, req);
  }
}
