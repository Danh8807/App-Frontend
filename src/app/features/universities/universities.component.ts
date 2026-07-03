import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UniversityService } from '../../core/services/university.service';
import { AuthService } from '../../core/services/auth.service';
import { University, UniversityCreate } from '../../core/models/models';

@Component({
  selector: 'app-universities',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-head">
      <div>
        <p class="eyebrow">Catalog</p>
        <h1>Universities</h1>
        <p>The schools students get matched against.</p>
      </div>
      @if (auth.isAdmin()) {
        <button class="btn btn-accent" (click)="openCreate()">+ New university</button>
      }
    </div>

    <div class="filters">
      <button class="chip-btn" [class.on]="filter() === 'ALL'" (click)="filter.set('ALL')">All</button>
      <button class="chip-btn" [class.on]="filter() === 'NU'" (click)="filter.set('NU')">National Universities</button>
      <button class="chip-btn" [class.on]="filter() === 'LAC'" (click)="filter.set('LAC')">Liberal Arts Colleges</button>
      <span class="count muted">{{ visible().length }} schools</span>
    </div>

    @if (error()) { <div class="alert alert-error">{{ error() }}</div> }

    <div class="card">
      @if (loading()) {
        <div class="empty"><span class="spinner"></span></div>
      } @else if (visible().length === 0) {
        <div class="empty">No universities here yet.</div>
      } @else {
        <table class="table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Name</th>
              <th>Type</th>
              <th>State</th>
              <th>Tier</th>
              <th>Min GPA</th>
              <th>Min SAT</th>
              <th>Accept.</th>
              @if (auth.isAdmin()) { <th></th> }
            </tr>
          </thead>
          <tbody>
            @for (u of visible(); track u.id) {
              <tr>
                <td><strong>#{{ u.ranking }}</strong></td>
                <td>
                  <strong>{{ u.name }}</strong>
                  <div class="muted" style="font-size:13px">{{ u.major }}</div>
                </td>
                <td><span class="chip">{{ u.type }}</span></td>
                <td class="muted">{{ u.state }}</td>
                <td><span class="chip chip-tier">{{ u.tier }}</span></td>
                <td>{{ u.minGPA }}</td>
                <td>{{ u.minSAT }}</td>
                <td class="muted">{{ u.acceptanceRate }}</td>
                @if (auth.isAdmin()) {
                  <td>
                    <div class="row-actions">
                      <button class="btn btn-ghost btn-sm" (click)="openEdit(u)">Edit</button>
                      <button class="btn btn-danger btn-sm" (click)="remove(u)">Delete</button>
                    </div>
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      }
    </div>

    @if (showForm()) {
      <div class="overlay" (click)="close()">
        <div class="dialog card" (click)="$event.stopPropagation()">
          <div class="card-pad">
            <h2>{{ editingId() ? 'Edit university' : 'New university' }}</h2>
            <div style="height:18px"></div>

            <div class="field">
              <label>Name</label>
              <input class="input" [(ngModel)]="form.name" />
            </div>
            <div class="grid-2">
              <div class="field">
                <label>State</label>
                <input class="input" [(ngModel)]="form.state" />
              </div>
              <div class="field">
                <label>Tier</label>
                <input class="input" [(ngModel)]="form.tier" placeholder="e.g. Top 20" />
              </div>
            </div>
            <div class="grid-2">
              <div class="field">
                <label>Ranking</label>
                <input class="input" type="number" min="1" [(ngModel)]="form.ranking" />
              </div>
              <div class="field">
                <label>Type</label>
                <select class="input" [(ngModel)]="form.type">
                  <option value="NU">National University</option>
                  <option value="LAC">Liberal Arts College</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label>Major(s)</label>
              <input class="input" [(ngModel)]="form.major" />
            </div>
            <div class="grid-2">
              <div class="field">
                <label>Min GPA</label>
                <input class="input" type="number" step="0.01" min="0" max="4" [(ngModel)]="form.minGPA" />
              </div>
              <div class="field">
                <label>Min SAT</label>
                <input class="input" type="number" min="400" max="1600" [(ngModel)]="form.minSAT" />
              </div>
            </div>
            <div class="field">
              <label>Acceptance rate</label>
              <input class="input" [(ngModel)]="form.acceptanceRate" placeholder="e.g. 14%" />
            </div>

            <div class="spread" style="margin-top:8px; justify-content:flex-end">
              <button class="btn btn-ghost" (click)="close()">Cancel</button>
              <button class="btn btn-primary" [disabled]="saving()" (click)="save()">
                @if (saving()) { <span class="spinner"></span> } @else { Save }
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .filters { display: flex; align-items: center; gap: 8px; margin-bottom: 18px; flex-wrap: wrap; }
      .chip-btn {
        font-family: var(--sans); font-size: 13px; font-weight: 600;
        padding: 7px 14px; border-radius: 999px;
        border: 1px solid var(--line); background: var(--paper-2);
        color: var(--ink-soft); cursor: pointer; transition: all .15s ease;
      }
      .chip-btn:hover { background: var(--paper); }
      .chip-btn.on { background: var(--ink); color: #fff; border-color: var(--ink); }
      .count { margin-left: auto; font-size: 13px; }
      .overlay {
        position: fixed; inset: 0; background: rgba(22,32,46,.4);
        display: flex; align-items: flex-start; justify-content: center;
        padding: 6vh 16px; z-index: 50; overflow-y: auto;
      }
      .dialog { width: 100%; max-width: 480px; }
    `,
  ],
})
export class UniversitiesComponent implements OnInit {
  private svc = inject(UniversityService);
  auth = inject(AuthService); // không private — template cần dùng auth.isAdmin()

  items = signal<University[]>([]);
  loading = signal(true);
  saving = signal(false);
  error = signal('');
  showForm = signal(false);
  editingId = signal<number | null>(null);
  filter = signal<'ALL' | 'NU' | 'LAC'>('ALL');

  // Lọc theo type + sắp xếp theo ranking
  visible = computed(() => {
    const f = this.filter();
    const list = f === 'ALL' ? this.items() : this.items().filter((u) => u.type === f);
    return [...list].sort((a, b) => a.ranking - b.ranking);
  });

  form: UniversityCreate = this.blank();

  ngOnInit(): void {
    this.load();
  }

  private blank(): UniversityCreate {
    return { name: '', state: '', acceptanceRate: '', minGPA: 0, minSAT: 0, major: '', tier: '', ranking: 0, type: 'NU' };
  }

  load(): void {
    this.loading.set(true);
    this.svc.getAll().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.error.set('Could not load universities.'); this.loading.set(false); },
    });
  }

  openCreate(): void { this.form = this.blank(); this.editingId.set(null); this.showForm.set(true); }

  openEdit(u: University): void {
    this.form = {
      name: u.name, state: u.state, acceptanceRate: u.acceptanceRate,
      minGPA: u.minGPA, minSAT: u.minSAT, major: u.major, tier: u.tier,
      ranking: u.ranking, type: u.type,
    };
    this.editingId.set(u.id);
    this.showForm.set(true);
  }

  close(): void { this.showForm.set(false); }

  save(): void {
    this.saving.set(true);
    const id = this.editingId();
    const op = id ? this.svc.update(id, this.form) : this.svc.create(this.form);
    op.subscribe({
      next: () => { this.saving.set(false); this.close(); this.load(); },
      error: () => { this.saving.set(false); this.error.set('Could not save. (Admin only)'); },
    });
  }

  remove(u: University): void {
    if (!confirm(`Delete ${u.name}?`)) return;
    this.svc.delete(u.id).subscribe({
      next: () => this.load(),
      error: () => this.error.set('Could not delete. (Admin only)'),
    });
  }
}