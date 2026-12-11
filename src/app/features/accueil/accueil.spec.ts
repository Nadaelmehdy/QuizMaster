
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Accueil } from './accueil';
import { QuizService } from '../../core/services/quiz';

describe('Accueil', () => {
  let component: Accueil;
  let fixture: ComponentFixture<Accueil>;

  const quizServiceMock = {
    nombreQuiz: () => 2,
    quizzes: () => [
      {
        id: 1,
        titre: 'HTML',
        questions: [{}, {}, {}],
      },
      {
        id: 2,
        titre: 'CSS',
        questions: [{}, {}],
      },
    ],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Accueil],
      providers: [
        {
          provide: QuizService,
          useValue: quizServiceMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Accueil);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate the number of quizzes', () => {
    expect(component.nombreQuiz()).toBe(2);
  });

  it('should calculate the total number of questions', () => {
    expect(component.nombreQuestions()).toBe(5);
  });

  it('should display only the first three quizzes', () => {
    expect(component.aLaUne().length).toBe(2);
  });

  it('should display the main title', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h1')?.textContent)
      .toContain('Testez vos connaissances');
  });
});
