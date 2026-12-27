import { Injectable, signal } from '@angular/core';

export interface UserProfile {
  nombre: string;
  correo: string;
  telefono: string;
  organizacion: string;
  rol: string;
  avatar: string;
}

const PERFIL_KEY = 'smartagro_profile';
const SESION_KEY = 'smartagro_demo_session';

const PERFIL_INICIAL: UserProfile = {
  nombre: 'Jhojan López',
  correo: 'jhojan@smartagro.local',
  telefono: '',
  organizacion: 'Centro educativo',
  rol: 'Administrador',
  avatar: ''
};

@Injectable({ providedIn: 'root' })
export class ProfileService {
  profile = signal<UserProfile>(this.readProfile());
  isLoggedIn = signal<boolean>(typeof sessionStorage !== 'undefined' && sessionStorage.getItem(SESION_KEY) === 'active');

  login(nombre: string, correo: string) {
    const profile = { ...this.profile(), nombre, correo, rol: 'Administrador' };
    this.saveProfile(profile);
    if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(SESION_KEY, 'active');
    this.isLoggedIn.set(true);
  }

  logout() {
    if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(SESION_KEY);
    this.isLoggedIn.set(false);
  }

  saveProfile(profile: UserProfile) {
    const adminProfile = { ...profile, rol: 'Administrador' };
    if (typeof localStorage !== 'undefined') localStorage.setItem(PERFIL_KEY, JSON.stringify(adminProfile));
    this.profile.set(adminProfile);
  }

  private readProfile(): UserProfile {
    if (typeof localStorage === 'undefined') return PERFIL_INICIAL;
    const saved = localStorage.getItem(PERFIL_KEY);
    return saved ? { ...PERFIL_INICIAL, ...JSON.parse(saved) as Partial<UserProfile>, rol: 'Administrador' } : PERFIL_INICIAL;
  }
}
