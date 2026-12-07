import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BarreProgression } from './barre-progression';

describe('BarreProgression', () => {
  let component: BarreProgression;
  let fixture: ComponentFixture<BarreProgression>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BarreProgression],
    }).compileComponents();

    fixture = TestBed.createComponent(BarreProgression);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
