import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../app.routes';
import { StepperService } from './stepper.service';

describe('stepGuard', () => {
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    router = TestBed.inject(Router);
  });

  it('redirige al último paso alcanzado si se entra por URL a uno no alcanzado', async () => {
    TestBed.inject(StepperService).reach(1);
    await router.navigateByUrl('/indicadores');
    expect(router.url).toBe('/estrategias');
  });

  it('deja entrar a un paso ya alcanzado', async () => {
    TestBed.inject(StepperService).reach(3);
    await router.navigateByUrl('/estrategias');
    expect(router.url).toBe('/estrategias');
  });
});
