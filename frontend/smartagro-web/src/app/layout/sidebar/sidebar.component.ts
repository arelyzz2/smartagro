import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { ProfileService } from '../../core/profile.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  private profileService = inject(ProfileService);
  private router = inject(Router);
  profile = this.profileService.profile;
  iniciales = computed(() => this.profile().nombre.split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase());

  items = [
    { ruta: '/dashboard',     icono: '🏠', texto: 'Inicio', exacto: true },
    { ruta: '/parcelas',      icono: '📍', texto: 'Parcelas', exacto: false },
    { ruta: '/dron',          icono: '🚁', texto: 'Dron', exacto: false },
    { ruta: '/camara',        icono: '🌡️', texto: 'Cámara IR', exacto: false },
    { ruta: '/riego',         icono: '💧', texto: 'Riego', exacto: false },
    { ruta: '/reportes',      icono: '📊', texto: 'Reportes', exacto: false },
    { ruta: '/alertas',       icono: '🔔', texto: 'Alertas', exacto: false },
    { ruta: '/configuracion', icono: '⚙️', texto: 'Configuración', exacto: false }
  ];

  salir() {
    this.profileService.logout();
    this.router.navigateByUrl('/login');
  }
}
