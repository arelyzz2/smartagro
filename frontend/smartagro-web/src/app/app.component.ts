import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { SidebarComponent } from './layout/sidebar/sidebar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent],
  template: `
    @if (router.url === '/' || router.url.startsWith('/login')) {
      <router-outlet />
    } @else {
      <div class="shell">
        <app-sidebar />
        <main class="content"><router-outlet /></main>
      </div>
    }
  `,
  styles: [`.shell { min-height: 100vh; }`]
})
export class AppComponent { router = inject(Router); }
