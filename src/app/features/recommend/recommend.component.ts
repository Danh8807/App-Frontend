import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RecommendationService } from '../../core/services/recommendation.service';
import { RecommendationRequest, RecommendationResponse } from '../../core/models/models';

@Component({
  selector: 'app-recommend',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-head">
      <div>
        <p class="eyebrow">Matching</p>
        <h1>Find a match</h1>
        <p>Enter a student's stats to see which universities they qualify for.</p>
      </div>
    </div>

    <div class="layout">
      <div class="card card-pad form-col">
        <div class="field">
          <label>Full name</label>
          <input class="input" [(ngModel)]="form.fullName" placeholder="Optional" />
        </div>
        <div class="field">
          <label>High school</label>
          <input class="input" [(ngModel)]="form.highSchool" placeholder="Optional" />
        </div>
        <div class="grid-2">
          <div class="field">
            <label>GPA</label>
            <input class="input" type="number" step="0.01" min = "0" max = "4.0" [(ngModel)]="form.gpa" />
          </div>
          <div class="field">
            <label>SAT score</label>
            <input class="input" type="number" min = "400" max = "1600" [(ngModel)]="form.satScore" />
          </div>
        </div>
        <button class="btn btn-accent" style="width:100%; justify-content:center"
                [disabled]="loading()" (click)="run()">
          @if (loading()) { <span class="spinner"></span> } @else { Show matches }
        </button>
        @if (error()) { <div class="alert alert-error" style="margin-top:16px">{{ error() }}</div> }
      </div>

      <div class="result-col">
        @if (result(); as r) {
          <div class="summary card card-pad">
            <div>
              <div class="muted" style="font-size:13px">Matched for</div>
              <div style="font-family:var(--display); font-size:20px">
                {{ r.studentName || 'this student' }}
              </div>
            </div>
            <div class="stats">
              <div><span class="num">{{ r.gpa }}</span><span class="lbl">GPA</span></div>
              <div><span class="num">{{ r.satScore }}</span><span class="lbl">SAT</span></div>
              <div><span class="num">{{ r.recommendedUniversities.length }}</span><span class="lbl">Matches</span></div>
            </div>
          </div>

          @if (r.recommendedUniversities.length === 0) {
            <div class="card empty">No universities match these stats. Try adjusting GPA or SAT.</div>
          } @else {
            <div class="matches">
              @for (u of r.recommendedUniversities; track u.id) {
                <div class="match card card-pad">
                  <div class="spread">
                    <div>
                      <div class="m-name">{{ u.name }}</div>
                      <div class="muted" style="font-size:13px">{{ u.state }} · {{ u.major }}</div>
                    </div>
                    <span class="chip chip-tier">{{ u.tier }}</span>
                  </div>
                  <div class="m-meta">
                    <span>Min GPA <strong>{{ u.minGPA }}</strong></span>
                    <span>Min SAT <strong>{{ u.minSAT }}</strong></span>
                    <span>Acceptance <strong>{{ u.acceptanceRate }}</strong></span>
                  </div>
                </div>
              }
            </div>
          }
        } @else {
          <div class="card empty">
            Fill in a GPA and SAT score, then run a match to see qualifying schools.
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .layout { display: grid; grid-template-columns: 340px 1fr; gap: 22px; align-items: start; }
      .form-col { position: sticky; top: 84px; }
      .summary { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; gap: 16px; flex-wrap: wrap; }
      .stats { display: flex; gap: 22px; }
      .stats .num { display: block; font-family: var(--display); font-size: 24px; color: var(--brass); line-height: 1; }
      .stats .lbl { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
      .matches { display: flex; flex-direction: column; gap: 12px; }
      .m-name { font-family: var(--display); font-size: 18px; }
      .m-meta { display: flex; gap: 20px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--line); font-size: 13px; color: var(--muted); flex-wrap: wrap; }
      .m-meta strong { color: var(--ink); }
      @media (max-width: 760px) {
        .layout { grid-template-columns: 1fr; }
        .form-col { position: static; }
      }
    `,
  ],
})
export class RecommendComponent {
  private svc = inject(RecommendationService);

  form: RecommendationRequest = { fullName: '', highSchool: '', gpa: 0, satScore: 0 };
  loading = signal(false);
  error = signal('');
  result = signal<RecommendationResponse | null>(null);

  run(): void {
    if (this.form.gpa < 0 || this.form.gpa > 4.0) {
      this.error.set('GPA phải từ 0 đến 4.0');
      return;
    }
    if (this.form.satScore < 400 || this.form.satScore > 1600) {
      this.error.set('SAT phải từ 400 đến 1600');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.svc.getRecommendations(this.form).subscribe({
      next: (res) => {
        this.result.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(
          err.status === 404
            ? 'The recommendations endpoint is not mapped in the API yet. See the note in recommendation.service.ts.'
            : 'Could not fetch matches.'
        );
      },
    });
  }
}
