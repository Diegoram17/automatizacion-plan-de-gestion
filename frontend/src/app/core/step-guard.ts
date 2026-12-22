import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { StepperService } from './stepper.service';
import { STEPS } from './steps';

/** Deja entrar solo a pasos ya alcanzados; si no, redirige al último alcanzado. */
export const stepGuard: CanActivateFn = (route) => {
  const max = inject(StepperService).maxReached();
  const index = STEPS.findIndex((step) => step.path === route.routeConfig?.path);
  return index <= max || inject(Router).createUrlTree(['/', STEPS[max].path]);
};
