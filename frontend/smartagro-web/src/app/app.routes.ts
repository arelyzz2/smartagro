import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { ProfileService } from './core/profile.service';

const requiereSesion: CanActivateFn = () => {
  const profile = inject(ProfileService);
  return profile.isLoggedIn() ? true : inject(Router).createUrlTree(['/login']);
};

export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
  { path: 'login', loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent) },
  { path: 'dashboard', canActivate: [requiereSesion], loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent) },
  { path: 'parcelas', canActivate: [requiereSesion], loadComponent: () => import('./pages/parcelas/parcelas.component').then(m => m.ParcelasComponent) },
  { path: 'dron', canActivate: [requiereSesion], loadComponent: () => import('./pages/dron/dron.component').then(m => m.DronComponent) },
  { path: 'camara', canActivate: [requiereSesion], loadComponent: () => import('./pages/camara-ir/camara-ir.component').then(m => m.CamaraIrComponent) },
  { path: 'riego', canActivate: [requiereSesion], loadComponent: () => import('./pages/riego/riego.component').then(m => m.RiegoComponent) },
  { path: 'reportes', canActivate: [requiereSesion], loadComponent: () => import('./pages/reportes/reportes.component').then(m => m.ReportesComponent) },
  { path: 'alertas', canActivate: [requiereSesion], loadComponent: () => import('./pages/alertas/alertas.component').then(m => m.AlertasComponent) },
  { path: 'configuracion', canActivate: [requiereSesion], loadComponent: () => import('./pages/configuracion/configuracion.component').then(m => m.ConfiguracionComponent) },
  { path: '**', redirectTo: '' }
];
