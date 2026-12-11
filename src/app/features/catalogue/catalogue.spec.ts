
import { Component, input, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Catalogue } from './catalogue';
import { CarteQuiz } from '../../shared/components/carte-quiz/carte-quiz';
import { QuizService } from '../../core/services/quiz';

// Mock du composant CarteQuiz
@Component({
  selector: 'app-carte-quiz',
  standalone: true,
  template: '<div class="carte-test">{{ quiz()?.titre }}</div>',
})
class CarteQuizStub {
  quiz = input<any>();
}

describe('Catalogue', () => {
  let component: Catalogue;
  let fixture: ComponentFixture<Catalogue>;

  const quizzesMock = signal([
    {
      id: 1,
      titre: 'HTML',
      description: 'Quiz sur HTML',
      categorie: 'Programmation',
      difficulte: 'Facile',
      questions: [],
    },
    {
      id: 2,
      titre: 'CSS',
      description: 'Quiz sur CSS',
      categorie: 'Programmation',
      difficulte: 'Moyen',
      questions: [],
    },
    {
      id: 3,
      titre: 'Culture générale',
      description: 'Questions de culture générale',
      categorie: 'Culture',
      difficulte: 'Difficile',
      questions: [],
    },
  ]);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Catalogue],
      providers: [
        {
          provide: QuizService,
          useValue: {
            quizzes: quizzesMock,
          },
        },
      ],
    })
      .overrideComponent(Catalogue, {
        remove: { imports: [CarteQuiz] },
        add: { imports: [CarteQuizStub] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(Catalogue);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display all quizzes initially', () => {
    expect(component.quizzesFiltres().length).toBe(3);
  });

  it('should filter quizzes by search', () => {
    component.changerRecherche('HTML');

    expect(component.quizzesFiltres().length).toBe(1);
    expect(component.quizzesFiltres()[0].titre).toBe('HTML');
  });

  it('should filter quizzes by category', () => {
    component.changerCategorie('Culture');

    expect(component.quizzesFiltres().length).toBe(1);
    expect(component.quizzesFiltres()[0].categorie).toBe('Culture');
  });

  it('should filter quizzes by difficulty', () => {
    component.changerNiveau('Facile');

    expect(component.quizzesFiltres().length).toBe(1);
    expect(component.quizzesFiltres()[0].difficulte).toBe('Facile');
  });

  it('should search without considering accents or uppercase', () => {
    component.changerRecherche('CULTURE GENERALE');

    expect(component.quizzesFiltres().length).toBe(1);
  });

  it('should detect active filters', () => {
    component.changerCategorie('Culture');

    expect(component.filtresActifs()).toBe(true);
  });

  it('should reset all filters', () => {
    component.changerRecherche('HTML');
    component.changerCategorie('Culture');
    component.changerNiveau('Difficile');

    component.reinitialiser();

    expect(component.recherche()).toBe('');
    expect(component.categorieSelectionnee()).toBe('Toutes');
    expect(component.niveauSelectionne()).toBe('Tous les niveaux');
    expect(component.quizzesFiltres().length).toBe(3);
    expect(component.filtresActifs()).toBe(false);
  });

  it('should display the catalogue title', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h1')?.textContent)
      .toContain('Catalogue');
  });
});
