import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NuevaAtencion } from './nueva-atencion';

describe('NuevaAtencion', () => {
  let component: NuevaAtencion;
  let fixture: ComponentFixture<NuevaAtencion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NuevaAtencion],
    }).compileComponents();

    fixture = TestBed.createComponent(NuevaAtencion);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
