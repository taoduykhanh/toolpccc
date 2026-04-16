import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
  },
  {
    path: 'co-so',
    loadComponent: () =>
      import('./pages/coso-list/coso-list.component').then(m => m.CosoListComponent),
  },
  {
    path: 'co-so/moi',
    loadComponent: () =>
      import('./pages/coso-detail/coso-detail.component').then(m => m.CosoDetailComponent),
  },
  {
    path: 'co-so/:id',
    loadComponent: () =>
      import('./pages/coso-detail/coso-detail.component').then(m => m.CosoDetailComponent),
  },
  {
    path: 'huong-dan',
    loadComponent: () =>
      import('./pages/huong-dan/huong-dan.component').then(m => m.HuongDanComponent),
  },
  {
    path: 'backup',
    loadComponent: () =>
      import('./pages/backup/backup.component').then(m => m.BackupComponent),
  },
  { path: '**', redirectTo: '' },
];
