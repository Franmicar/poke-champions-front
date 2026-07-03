import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { TeambuilderComponent } from './features/teambuilder/teambuilder.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'teambuilder', component: TeambuilderComponent },
  { path: 'calculator', loadComponent: () => import('./features/calculator/calculator.component').then(m => m.CalculatorComponent) },
  { path: '**', redirectTo: '' }
];
