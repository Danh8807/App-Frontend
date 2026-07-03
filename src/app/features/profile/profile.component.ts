import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProfileService } from '../../core/services/profile.service';
import { RecommendationService } from '../../core/services/recommendation.service';
import { Profile, ProfileUpsert, RecommendationResponse } from '../../core/models/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-head">
      <div>
        <p class="eyebrow">Your account</p>
        <h1>My Profile</h1>
        <p>Fill in your academic profile, then find universities that match.</p>
      </div>
    </div>

    @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
    @if (savedMsg()) { <div class="alert alert-ok">{{ savedMsg() }}</div> }

    @if (loading()) {
      <div class="card empty"><span class="spinner"></span></div>
    } @else {
      <div class="layout">
        <!-- CỘT TRÁI: form profile -->
        <div class="card card-pad">
          <h2 style="font-size:18px; margin-bottom:16px">
            {{ hasProfile() ? 'Edit your profile' : 'Create your profile' }}
          </h2>

          <div class="field">
            <label>Full name</label>
            <input class="input" [(ngModel)]="form.fullName" />
          </div>
          <div class="field">
            <label>High school</label>
            <input class="input" [(ngModel)]="form.highSchool" />
          </div>
          <div class="grid-2">
            <div class="field">
              <label>GPA</label>
              <input class="input" type="number" step="0.01" min="0" max="4"
                     [(ngModel)]="form.gpa" />
            </div>
            <div class="field">
              <label>SAT score</label>
              <input class="input" type="number" min="400" max="1600"
                     [(ngModel)]="form.satScore" />
            </div>
          </div>

          <button class="btn btn-primary" style="width:100%; justify-content:center"
                  [disabled]="saving()" (click)="saveProfile()">
            @if (saving()) { <span class="spinner"></span> }
            @else { {{ hasProfile() ? 'Save changes' : 'Create profile' }} }
          </button>
        </div>

        <!-- CỘT PHẢI: Match (chỉ hiện khi đã có profile) -->
        <div class="result-col">
          @if (!hasProfile()) {
            <div class="card empty">
              Create your profile first, then a "Find matches" button will appear here.
            </div>
          } @else {
            <div class="card card-pad match-cta">
              <div>
                <div style="font-family:var(--display); font-size:18px">Ready to match</div>
                <div class="muted" style="font-size:14px">
                  Based on GPA {{ form.gpa }} and SAT {{ form.satScore }}
                </div>
              </div>
              <button class="btn btn-accent" [disabled]="matching()" (click)="runMatch()">
                @if (matching()) { <span class="spinner"></span> } @else { Find matches }
              </button>
            </div>

            @if (result(); as r) {
              <div class="summary card card-pad">
                <div class="muted" style="font-size:13px">Matches found</div>
                <div class="big">{{ r.recommendedUniversities.length }}</div>
              </div>

              @if (r.recommendedUniversities.length === 0) {
                <div class="card empty">No universities match your stats yet.</div>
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
            }
          }
        </div>
      </div>
    }
  `,
  styles: [
    `
      .layout { display: grid; grid-template-columns: 360px 1fr; gap: 22px; align-items: start; }
      .match-cta { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 16px; }
      .summary { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
      .summary .big { font-family: var(--display); font-size: 30px; color: var(--brass); }
      .matches { display: flex; flex-direction: column; gap: 12px; }
      .m-name { font-family: var(--display); font-size: 18px; }
      .m-meta { display: flex; gap: 20px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--line); font-size: 13px; color: var(--muted); flex-wrap: wrap; }
      .m-meta strong { color: var(--ink); }
      @media (max-width: 760px) { .layout { grid-template-columns: 1fr; } }
    `,
  ],
})
export class ProfileComponent implements OnInit {
  private profileSvc = inject(ProfileService);
  private recSvc = inject(RecommendationService);

  loading = signal(true);
  saving = signal(false);
  matching = signal(false);
  error = signal('');
  savedMsg = signal('');
  hasProfile = signal(false);
  result = signal<RecommendationResponse | null>(null);

  form: ProfileUpsert = { fullName: '', highSchool: '', gpa: 0, satScore: 0 };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.profileSvc.getMine().subscribe({
      next: (p: Profile | null) => {
        if (p) {
          this.form = { fullName: p.fullName, highSchool: p.highSchool, gpa: p.gpa, satScore: p.satScore };
          this.hasProfile.set(true);
        }
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load your profile.');
        this.loading.set(false);
      },
    });
  }

  saveProfile(): void {
    if (this.form.gpa < 0 || this.form.gpa > 4) { this.error.set('GPA phải từ 0 đến 4.0'); return; }
    if (this.form.satScore < 400 || this.form.satScore > 1600) { this.error.set('SAT phải từ 400 đến 1600'); return; }

    this.saving.set(true);
    this.error.set('');
    this.savedMsg.set('');
    this.profileSvc.save(this.form).subscribe({
      next: () => {
        this.saving.set(false);
        this.hasProfile.set(true);
        this.savedMsg.set('Profile saved.');
        this.result.set(null); // reset kết quả cũ vì stats có thể đã đổi
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Could not save profile.');
      },
    });
  }

  runMatch(): void {
    this.matching.set(true);
    this.error.set('');
    this.recSvc.getRecommendations({
      fullName: this.form.fullName,
      highSchool: this.form.highSchool,
      gpa: this.form.gpa,
      satScore: this.form.satScore,
    }).subscribe({
      next: (res) => {
        this.result.set(res);
        this.matching.set(false);
      },
      error: (err) => {
        this.matching.set(false);
        this.error.set(
          err.status === 404
            ? 'The recommendations endpoint is not mapped in the API yet.'
            : 'Could not fetch matches.'
        );
      },
    });
  }
}
