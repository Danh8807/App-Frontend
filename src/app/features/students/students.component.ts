import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { StudentService } from '../../core/services/student.service';
import { AuthService } from '../../core/services/auth.service';
import { Student, StudentCreate } from '../../core/models/models';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="page-head">
      <div>
        <p class="eyebrow">Profiles</p>
        <h1>Students</h1>
        <p>Manage applicant profiles used for matching.</p>
      </div>
      @if (auth.isAdmin()) {
        <button class="btn btn-accent" (click)="openCreate()">+ New student</button>
      }
    </div>

    @if (error()) { <div class="alert alert-error">{{ error() }}</div> }

    <div class="card">
      @if (loading()) {
        <div class="empty"><span class="spinner"></span></div>
      } @else if (students().length === 0) {
        <div class="empty">No students yet. Add the first one to get started.</div>
      } @else {
        <table class="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>High school</th>
              <th>GPA</th>
              <th>SAT</th>
              <th>Added</th>
              @if (auth.isAdmin()) { <th></th> }
            </tr>
          </thead>
          <tbody>
            @for (s of students(); track s.id) {
              <tr>
                <td><strong>{{ s.fullName }}</strong></td>
                <td class="muted">{{ s.highSchool }}</td>
                <td>{{ s.gpa }}</td>
                <td>{{ s.satScore }}</td>
                <td class="muted">{{ s.createdAt | date: 'mediumDate' }}</td>
                @if (auth.isAdmin()) {
                  <td>
                    <div class="row-actions">
                      <button class="btn btn-ghost btn-sm" (click)="openEdit(s)">Edit</button>
                      <button class="btn btn-danger btn-sm" (click)="remove(s)">Delete</button>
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
            <h2>{{ editingId() ? 'Edit student' : 'New student' }}</h2>
            <div style="height:18px"></div>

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
                <input class="input" type="number" step="0.01" min="0" max="4" [(ngModel)]="form.gpa" />
              </div>
              <div class="field">
                <label>SAT score</label>
                <input class="input" type="number" min="400" max="1600" [(ngModel)]="form.satScore" />
              </div>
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
      .overlay {
        position: fixed; inset: 0; background: rgba(22,32,46,.4);
        display: flex; align-items: flex-start; justify-content: center;
        padding: 8vh 16px; z-index: 50;
      }
      .dialog { width: 100%; max-width: 460px; }
    `,
  ],
})
export class StudentsComponent implements OnInit {
  private svc = inject(StudentService);
  auth = inject(AuthService); // không private — template cần dùng auth.isAdmin()

  students = signal<Student[]>([]);
  loading = signal(true);
  saving = signal(false);
  error = signal('');
  showForm = signal(false);
  editingId = signal<number | null>(null);

  form: StudentCreate = this.blank();

  ngOnInit(): void {
    this.load();
  }

  private blank(): StudentCreate {
    return { fullName: '', highSchool: '', gpa: 0, satScore: 0 };
  }

  load(): void {
    this.loading.set(true);
    this.svc.getAll().subscribe({
      next: (data) => {
        this.students.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load students.');
        this.loading.set(false);
      },
    });
  }

  openCreate(): void {
    this.form = this.blank();
    this.editingId.set(null);
    this.showForm.set(true);
  }

  openEdit(s: Student): void {
    this.form = { fullName: s.fullName, highSchool: s.highSchool, gpa: s.gpa, satScore: s.satScore };
    this.editingId.set(s.id);
    this.showForm.set(true);
  }

  close(): void {
    this.showForm.set(false);
  }

  save(): void {
    this.saving.set(true);
    const id = this.editingId();
    const op = id ? this.svc.update(id, this.form) : this.svc.create(this.form);
    op.subscribe({
      next: () => {
        this.saving.set(false);
        this.close();
        this.load();
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Could not save. (Admin only)');
      },
    });
  }

  remove(s: Student): void {
    if (!confirm(`Delete ${s.fullName}?`)) return;
    this.svc.delete(s.id).subscribe({
      next: () => this.load(),
      error: () => this.error.set('Could not delete. (Admin only)'),
    });
  }
}