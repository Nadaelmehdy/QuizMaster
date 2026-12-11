
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CarteQuiz } from './carte-quiz';

describe('CarteQuiz', () => {
  let component: CarteQuiz;
  let fixture: ComponentFixture<CarteQuiz>;

  const quizMock = {
    id: 1,
    titre: 'HTML',
    description: 'Quiz sur les bases du HTML',
    categorie: 'Programmation',
    difficulte: 'Facile',
    tempsParQuestion: 30,
    questions: [
      { id: 1 },
      { id: 2 },
      { id: 3 },
    ],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarteQuiz],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CarteQuiz);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('quiz', quizMock);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should receive the quiz input', () => {
    expect(component.quiz()).toEqual(quizMock);
  });

  it('should calculate the difficulty level in lowercase', () => {
    expect(component.niveau()).toBe('facile');
  });

  it('should display the quiz title', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h3')?.textContent).toContain('HTML');
  });

  it('should display the category', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.categorie')?.textContent)
      .toContain('Programmation');
  });

  it('should display the difficulty', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.niveau')?.textContent).toContain('Facile');
  });

  it('should display the number of questions', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.meta')?.textContent).toContain('3 questions');
  });

  it('should display the time per question', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.meta')?.textContent).toContain('30 s / question');
  });

  it('should navigate to the quiz page', () => {
    const element: HTMLElement = fixture.nativeElement;
    const link = element.querySelector('a');

    expect(link?.getAttribute('href')).toBe('/passage-quiz/1');
  });
});
