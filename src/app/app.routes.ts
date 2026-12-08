import { Routes } from '@angular/router';
import { CurrencyPage } from './pages/currency/currency-page';
import { LogbookPage } from './pages/logbook/logbook-page';
import { MeasurePage } from './pages/measure/measure-page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'measure' },
  { path: 'measure', component: MeasurePage },
  { path: 'currency', component: CurrencyPage },
  { path: 'logbook', component: LogbookPage },
  { path: '**', redirectTo: 'measure' },
];
