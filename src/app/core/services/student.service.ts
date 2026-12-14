
import { Injectable, signal } from '@angular/core';
import { Student } from '../models/student_model';

@Injectable({
  providedIn: 'root'
})
export class StudentService {

  private readonly STORAGE_KEY = 'quizmaster_etudiants';

  private studentsSignal = signal<Student[]>(this.loadStudents());

  students = this.studentsSignal.asReadonly();

  private loadStudents(): Student[] {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) as Student[] : [];
  }

  private saveStudents(students: Student[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(students));
    this.studentsSignal.set(students);
  }

  getAll(): Student[] {
    return this.studentsSignal();
  }

  getById(id: string): Student | undefined {
    return this.studentsSignal().find(student => student.id === id);
  }

  add(student: Student): void {
    const students = [...this.studentsSignal(), student];
    this.saveStudents(students);
  }

  update(id: string, updatedStudent: Student): void {
    const students = this.studentsSignal().map(student =>
      student.id === id ? updatedStudent : student
    );

    this.saveStudents(students);
  }

  delete(id: string): void {
    const students = this.studentsSignal().filter(student => student.id !== id);
    this.saveStudents(students);
  }

  search(term: string): Student[] {
    const normalizedTerm = term.toLowerCase().trim();

    return this.studentsSignal().filter(student =>
      student.nom.toLowerCase().includes(normalizedTerm) ||
      student.email.toLowerCase().includes(normalizedTerm) ||
      student.apogee.includes(normalizedTerm)
    );
  }
}
