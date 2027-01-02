import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { StepperService } from '../../core/stepper.service';
import { HomePage } from './home';

describe('HomePage', () => {
  let stepper: StepperService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    stepper = TestBed.inject(StepperService);
  });

  const render = async () => {
    const fixture = TestBed.createComponent(HomePage);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  };
  const start = (element: HTMLElement) => element.querySelector<HTMLAnchorElement>('.start')!;

  it('muestra los 6 pasos y avisa que incluye datos de demostración', async () => {
    const element = await render();
    expect(element.querySelectorAll('ol li')).toHaveLength(6);
    expect(element.textContent).toContain('Incluye datos de demostración');
  });

  it('sin avance, "Empezar" abre el paso 1', async () => {
    const link = start(await render());
    expect(link.textContent).toBe('Empezar');
    expect(link.getAttribute('href')).toBe('/foda');
  });

  it('con avance, continúa en el último paso visitado', async () => {
    stepper.reach(3);
    stepper.visit(2);
    const link = start(await render());
    expect(link.textContent).toBe('Continuar en el paso 3');
    expect(link.getAttribute('href')).toBe('/objetivos');
  });
});
