import { Routes } from '@angular/router';
import { stepGuard } from './core/step-guard';
import { StepPath } from './core/steps';

const step = (path: StepPath, loadComponent: Routes[number]['loadComponent']) => ({
  path,
  loadComponent,
  canActivate: [stepGuard],
});

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
  },
  {
    path: '',
    loadComponent: () => import('./pages/workshop/workshop').then((m) => m.WorkshopPage),
    children: [
      step('foda', () => import('./pages/foda/foda').then((m) => m.FodaPage)),
      step('estrategias', () =>
        import('./pages/strategies/strategies').then((m) => m.StrategiesPage),
      ),
      step('objetivos', () =>
        import('./pages/objectives/objectives').then((m) => m.ObjectivesPage),
      ),
      step('indicadores', () =>
        import('./pages/indicators/indicators').then((m) => m.IndicatorsPage),
      ),
      step('iniciativas', () =>
        import('./pages/initiatives/initiatives').then((m) => m.InitiativesPage),
      ),
      step('cuadro-de-mando', () =>
        import('./pages/scorecard/scorecard').then((m) => m.ScorecardPage),
      ),
    ],
  },
  { path: '**', redirectTo: '' },
];
