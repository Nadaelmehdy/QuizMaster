
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StudentService } from '../../../../core/services/student.service';
import { Student } from '../../../../core/models/student_model';

@Component({
  selector: 'app-student-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './student-details.html',
  styleUrl: './student-details.scss'
})
export class StudentDetails {
  private route = inject(ActivatedRoute);
  private studentService = inject(StudentService);

  studentId = this.route.snapshot.paramMap.get('id');

  student: Student | undefined = this.studentId
    ? this.studentService.getById(this.studentId)
    : undefined;
}
