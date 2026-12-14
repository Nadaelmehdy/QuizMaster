
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StudentService } from '../../../core/services/student.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard {
  private studentService = inject(StudentService);

  students = this.studentService.students;

  totalStudents = computed(() => this.students().length);

  totalQuizzes = signal(this.getStorageCount('quizmaster_quiz'));

  totalResults = signal(this.getStorageCount('quizmaster_historique'));

  private getStorageCount(key: string): number {
    try {
      const data = localStorage.getItem(key);
      if (!data) return 0;

      const parsedData = JSON.parse(data);
      return Array.isArray(parsedData) ? parsedData.length : 0;
    } catch {
      return 0;
    }
  }
}
