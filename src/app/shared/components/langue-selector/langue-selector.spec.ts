import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LangueSelector } from './langue-selector';

describe('LangueSelector', () => {
  let component: LangueSelector;
  let fixture: ComponentFixture<LangueSelector>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LangueSelector],
    }).compileComponents();

    fixture = TestBed.createComponent(LangueSelector);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
