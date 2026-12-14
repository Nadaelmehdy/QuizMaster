
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StudentService } from '../../../../core/services/student.service';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './student-list.html',
  styleUrl: './student-list.scss'
})
export class StudentList {
  private studentService = inject(StudentService);

  searchTerm = signal('');

  students = this.studentService.students;

  filteredStudents = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();

    if (!term) {
      return this.students();
    }

    return this.students().filter(student =>
      student.nom.toLowerCase().includes(term) ||
      student.email.toLowerCase().includes(term) ||
      student.apogee.toLowerCase().includes(term)
    );
  });

  totalStudents = computed(() => this.students().length);

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);
  }

  deleteStudent(id: string): void {
    const confirmed = confirm('Voulez-vous vraiment supprimer cet étudiant ?');

    if (confirmed) {
      this.studentService.delete(id);
    }
  }
}
