import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CarteQuiz } from './carte-quiz';

describe('CarteQuiz', () => {
  let component: CarteQuiz;
  let fixture: ComponentFixture<CarteQuiz>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarteQuiz],
    }).compileComponents();

    fixture = TestBed.createComponent(CarteQuiz);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
