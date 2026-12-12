import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { vi } from 'vitest';

import { PassageQuiz } from './passage-quiz';
import type { Quiz } from '../../shared/models/quiz.model';

const reponses = [
  { id: 1, texte: 'Bonne', estCorrecte: true },
  { id: 2, texte: 'Mauvaise', estCorrecte: false },
];

const QUIZ: Quiz = {
  id: 1,
  titre: 'Quiz de test',
  description: '',
  categorie: 'Test',
  difficulte: 'Facile',
  tempsParQuestion: 3,
  questions: [
    { id: 10, enonce: 'Question A', reponses, explication: 'Parce que.' },
    { id: 20, enonce: 'Question B', reponses },
  ],
};

describe('PassageQuiz', () => {
  let fixture: ComponentFixture<PassageQuiz>;
  let component: PassageQuiz;
  let navigate: ReturnType<typeof vi.spyOn>;

  function creer(id = '1'): void {
    TestBed.configureTestingModule({
      imports: [PassageQuiz],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id }) } } },
      ],
    });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(PassageQuiz);
    component = fixture.componentInstance;
    rafraichir();
  }

  function rafraichir(): void {
    TestBed.tick();
    fixture.detectChanges();
  }

  function charger(): void {
    TestBed.inject(HttpTestingController).expectOne('assets/quiz.json').flush([QUIZ]);
    rafraichir();
  }

  function attendre(secondes: number): void {
    for (let i = 0; i < secondes; i++) {
      vi.advanceTimersByTime(1000);
      rafraichir();
    }
  }

  const element = (): HTMLElement => fixture.nativeElement;
  const texte = (): string => element().textContent ?? '';
  const boutons = () => element().querySelectorAll<HTMLButtonElement>('.answer-btn');

  function cliquer(selecteur: string, index = 0): void {
    element().querySelectorAll<HTMLButtonElement>(selecteur)[index].click();
    rafraichir();
  }

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => vi.useRealTimers());

  it('charge le quiz même si les données arrivent après la page', () => {
    creer();
    expect(texte()).toContain('Chargement');
    expect(navigate).not.toHaveBeenCalled();
    charger();
    expect(texte()).toContain('Quiz de test');
  });

  it('redirige vers le catalogue si le quiz est inconnu', () => {
    creer('99');
    charger();
    expect(navigate).toHaveBeenCalledWith(['/catalogue']);
  });

  it('affiche une question, ses réponses et le compteur', () => {
    creer();
    charger();
    expect(texte()).toContain('Question 1 / 2');
    expect(texte()).toContain('Question A');
    expect(texte()).not.toContain('Question B');
    expect(boutons().length).toBe(2);
  });

  it('bonne réponse : score +1, vert et explication immédiats', () => {
    creer();
    charger();
    cliquer('.answer-btn', 0);
    expect(component.score()).toBe(1);
    expect(boutons()[0].classList).toContain('correct');
    expect(texte()).toContain('Bonne réponse');
    expect(texte()).toContain('Parce que.');
  });

  it('mauvaise réponse : score inchangé, rouge et vert, pas de second choix', () => {
    creer();
    charger();
    cliquer('.answer-btn', 1);
    component.choisirReponse(0);
    expect(component.score()).toBe(0);
    expect(boutons()[0].classList).toContain('correct');
    expect(boutons()[1].classList).toContain('incorrect');
    expect(boutons()[0].disabled).toBe(true);
    expect(component.reponsesDonnees().length).toBe(1);
  });

  it('le timer décompte, se fige après la réponse et repart à la question suivante', () => {
    creer();
    charger();
    attendre(1);
    expect(component.timer.tempsRestant()).toBe(2);
    cliquer('.answer-btn');
    attendre(5);
    expect(component.timer.tempsRestant()).toBe(2);
    cliquer('.next-btn');
    expect(component.timer.tempsRestant()).toBe(3);
    attendre(1);
    expect(component.timer.tempsRestant()).toBe(2);
    expect(texte()).toContain('Question B');
  });

  it('expiration : question non répondue, réponses bloquées, on peut continuer', () => {
    creer();
    charger();
    attendre(3);
    expect(texte()).toContain('Temps écoulé');
    expect(boutons()[0].disabled).toBe(true);
    component.choisirReponse(0);
    expect(component.score()).toBe(0);
    expect(component.reponsesDonnees()).toEqual([{ questionId: 10, reponseId: null }]);
    cliquer('.next-btn');
    expect(texte()).toContain('Question B');
    expect(texte()).not.toContain('Temps écoulé');
  });

  it('ne saute pas une question sans réponse', () => {
    creer();
    charger();
    component.questionSuivante();
    expect(component.indexQuestion()).toBe(0);
  });

  it('termine une seule fois et transmet les données aux résultats', () => {
    creer();
    charger();
    cliquer('.answer-btn', 0);
    cliquer('.next-btn');
    attendre(3);
    expect(texte()).toContain('Terminer le quiz');
    component.questionSuivante();
    component.questionSuivante();

    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(['/resultats'], {
      state: {
        quiz: QUIZ,
        score: 1,
        totalQuestions: 2,
        reponsesSelectionnees: [
          { questionId: 10, reponseId: 1 },
          { questionId: 20, reponseId: null },
        ],
        questionsNonRepondues: [20],
      },
    });
    expect(component.timer.enMarche()).toBe(false);
  });

  it('arrête le timer quand on quitte la page', () => {
    creer();
    charger();
    fixture.destroy();
    expect(component.timer.enMarche()).toBe(false);
  });
});


