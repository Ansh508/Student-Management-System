import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StudentService, Student } from '../services/student.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <h2>Students</h2>

  <div class="grid">
    <div class="card">
      <h3>{{editId ? 'Edit Student' : 'Add Student'}}</h3>
      <label>Name</label>
      <input [(ngModel)]="form.name" />
      <label>Class</label>
      <input [(ngModel)]="form.class" />
      <label>Section</label>
      <input [(ngModel)]="form.section" />

      <div class="row">
        <button (click)="save()">{{editId ? 'Update' : 'Create'}}</button>
        <button (click)="reset()" *ngIf="editId">Cancel</button>
      </div>
      <p class="msg" *ngIf="msg">{{msg}}</p>
    </div>

    <div class="card">
      <h3>List</h3>
      <button (click)="load()" [disabled]="loading">
        {{ loading ? 'Loading...' : 'Refresh' }}
      </button>
      <div *ngIf="loading && !students.length" class="loading">Loading students...</div>
      <table class="tbl" *ngIf="students.length && !loading">
        <thead><tr><th>Id</th><th>Name</th><th>Class</th><th>Section</th><th>Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let s of students">
            <td>{{s.id}}</td>
            <td>{{s.name}}</td>
            <td>{{s.class}}</td>
            <td>{{s.section}}</td>
            <td class="actions">
              <button (click)="edit(s)">Edit</button>
              <button (click)="remove(s.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
      <p *ngIf="!students.length && !loading">No students found. Click "Refresh" to load or create a new student.</p>
    </div>
  </div>
  `,
  styles: [`
    .grid{display:grid;grid-template-columns:1fr 1.2fr;gap:16px}
    .card{padding:12px;border:1px solid #333;border-radius:8px;display:grid;gap:8px}
    .row{display:flex;gap:8px}
    .tbl{width:100%;border-collapse:collapse}
    .tbl th,.tbl td{border:1px solid #333;padding:6px}
    .actions{display:flex;gap:6px}
    .msg{opacity:.9}
    .loading {
      padding: 12px;
      text-align: center;
      color: #666;
      font-style: italic;
    }
    button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    @media(max-width:900px){.grid{grid-template-columns:1fr}}
  `]
})
export class StudentsComponent implements OnInit {
  students: Student[] = [];
  msg = '';
  loading = false;
  editId: number | null = null;

  form = { name: '', class: '', section: '' };

  constructor(
    private api: StudentService,
    private cdr: ChangeDetectorRef,
    private zone: NgZone
  ) {}

  ngOnInit() { 
    this.load(); 
  }

  load() {
    this.msg = '';
    this.loading = true;
    this.cdr.detectChanges();
    
    this.api.getAll().subscribe({
      next: res => {
        this.zone.run(() => {
          this.students = res || [];
          this.loading = false;
          this.cdr.detectChanges();
        });
      },
      error: err => {
        this.zone.run(() => {
          this.msg = err?.error ?? 'Failed to load';
          this.loading = false;
          this.cdr.detectChanges();
          console.error('Failed to load students:', err);
        });
      }
    });
  }

  save() {
    this.msg = '';
    const payload = { ...this.form };

    if (!payload.name || !payload.class || !payload.section) {
      this.msg = 'All fields are required.';
      return;
    }

    if (this.editId) {
      this.api.update(this.editId, payload).subscribe({
        next: () => { 
          this.zone.run(() => {
            this.msg = 'Updated successfully!'; 
            this.reset(); 
            this.cdr.detectChanges();
            this.load();
          });
        },
        error: err => {
          this.zone.run(() => {
            this.msg = err?.error ?? 'Update failed';
            this.cdr.detectChanges();
            console.error('Update error:', err);
          });
        }
      });
    } else {
      this.api.create(payload).subscribe({
        next: () => { 
          this.zone.run(() => {
            this.msg = 'Created successfully!'; 
            this.reset(); 
            this.cdr.detectChanges();
            this.load();
          });
        },
        error: err => {
          this.zone.run(() => {
            this.msg = err?.error ?? 'Create failed';
            this.cdr.detectChanges();
            console.error('Create error:', err);
          });
        }
      });
    }
  }

  edit(s: Student) {
    this.editId = s.id;
    this.form = { name: s.name, class: s.class, section: s.section };
  }

  reset() {
    this.editId = null;
    this.form = { name: '', class: '', section: '' };
  }

  remove(id: number) {
    if (!confirm('Delete this student?')) return;
    this.api.delete(id).subscribe({
      next: () => {
        this.zone.run(() => {
          this.msg = 'Deleted successfully!';
          this.cdr.detectChanges();
          this.load();
        });
      },
      error: err => {
        this.zone.run(() => {
          this.msg = err?.error ?? 'Delete failed';
          this.cdr.detectChanges();
          console.error('Delete error:', err);
        });
      }
    });
  }
}
