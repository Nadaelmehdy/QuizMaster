
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { StudentService } from '../../../../core/services/student.service';
import { Student } from '../../../../core/models/student_model';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './student-form.html',
  styleUrl: './student-form.scss'
})
export class StudentForm {
  private fb = inject(FormBuilder);
  private studentService = inject(StudentService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  studentId = this.route.snapshot.paramMap.get('id');
  isEditMode = !!this.studentId;

  form = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    apogee: ['', Validators.required]
  });

  constructor() {
    if (this.studentId) {
      const student = this.studentService.getById(this.studentId);

      if (student) {
        this.form.patchValue({
          nom: student.nom,
          email: student.email,
          apogee: student.apogee
        });
      }
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const studentData = this.form.getRawValue();

    if (this.isEditMode && this.studentId) {
      const updatedStudent: Student = {
        id: this.studentId,
        ...studentData
      };

      this.studentService.update(this.studentId, updatedStudent);
    } else {
      const newStudent: Student = {
        id: Date.now().toString(),
        ...studentData
      };

      this.studentService.add(newStudent);
    }

    this.router.navigate(['/professeur/etudiants']);
  }

  cancel(): void {
    this.router.navigate(['/professeur/etudiants']);
  }
}
