import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProfileService } from '../../core/profile.service';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <main class="login-page">
      <section class="glass-card">
        <header class="card-heading">
          <div class="brand-mark">❧</div>
          <span class="eyebrow">SMARTAGRO · ADMINISTRACIÓN</span>
          @if (!registro()) {
            <h1>Bienvenido</h1>
            <p>Ingresa para administrar el monitoreo y cuidado de tus cultivos.</p>
          } @else {
            <h1>Crear cuenta</h1>
            <p>Registra el perfil del administrador de SmartAgro.</p>
          }
        </header>

        @if (!registro()) {
          <form (ngSubmit)="entrar()">
            <label for="correo">Correo electrónico</label>
            <input id="correo" name="correo" [(ngModel)]="correo" required type="email" autocomplete="username" placeholder="admin@smartagro.com">
            <label for="clave">Contraseña</label>
            <input id="clave" name="clave" [(ngModel)]="clave" required type="password" autocomplete="current-password" placeholder="••••••••">
            @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
            <button type="submit" class="submit">Ingresar <span>→</span></button>
            <div class="mode-switch"><span>¿Aún no tienes cuenta?</span><button type="button" class="switch-button" (click)="mostrarRegistro()">Registrar</button></div>
            <p class="demo-note">Acceso conectado al servidor SmartAgro.</p>
          </form>
        } @else {
          <form (ngSubmit)="registrar()">
            <label for="nombreRegistro">Nombre completo</label>
            <input id="nombreRegistro" name="nombreRegistro" [(ngModel)]="nombreRegistro" required autocomplete="name" placeholder="Tu nombre">
            <label for="correoRegistro">Correo electrónico</label>
            <input id="correoRegistro" name="correoRegistro" [(ngModel)]="correoRegistro" required type="email" autocomplete="email" placeholder="admin@smartagro.com">
            <label for="claveRegistro">Contraseña</label>
            <input id="claveRegistro" name="claveRegistro" [(ngModel)]="claveRegistro" required minlength="8" type="password" autocomplete="new-password" placeholder="Mínimo 8 caracteres">
            <label for="confirmarClave">Confirmar contraseña</label>
            <input id="confirmarClave" name="confirmarClave" [(ngModel)]="confirmarClave" required type="password" autocomplete="new-password" placeholder="Repite tu contraseña">
            @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
            <button type="submit" class="submit">Registrar <span>→</span></button>
            <div class="mode-switch"><span>¿Ya tienes cuenta?</span><button type="button" class="switch-button" (click)="mostrarLogin()">Iniciar sesión</button></div>
            <p class="demo-note">Tu cuenta se guardará en la base de datos.</p>
          </form>
        }
      </section>
    </main>
  `,
  styles: [`
    .login-page { min-height: 100vh; display: grid; place-items: center; padding: 24px 16px; background: linear-gradient(rgba(9, 29, 23, .53), rgba(9, 29, 23, .53)), url('/campo-agro.png') center / cover no-repeat fixed; }
    .glass-card { width: min(100%, 390px); max-height: calc(100vh - 32px); overflow-y: auto; padding: 30px 32px 25px; color: #fff; border: 1px solid rgba(255,255,255,.43); border-radius: 20px; background: rgba(232, 244, 241, .20); box-shadow: 0 18px 55px rgba(0,0,0,.24), inset 0 1px rgba(255,255,255,.18); backdrop-filter: blur(13px); -webkit-backdrop-filter: blur(13px); }
    .card-heading { text-align: center; margin-bottom: 24px; }.brand-mark { width: 44px; height: 44px; margin: 0 auto 5px; color: #fff; font-size: 47px; line-height: 39px; text-shadow: 0 2px 8px #0005; }.eyebrow { color: rgba(255,255,255,.88); font-size: 10px; font-weight: 800; letter-spacing: 1.5px; }
    .card-heading h1 { margin: 10px 0 7px; color: #fff; font-size: 29px; line-height: 1.15; text-shadow: 0 2px 8px rgba(0,0,0,.2); }.card-heading p { max-width: 290px; margin: 0 auto; color: rgba(255,255,255,.88); font-size: 13px; line-height: 1.45; }
    form label { display: block; margin: 15px 0 7px; color: #fff; font-size: 12px; font-weight: 700; text-shadow: 0 1px 5px #0005; }
    form input { width: 100%; min-height: 43px; padding: 11px 13px; border: 1px solid rgba(255,255,255,.38); border-radius: 10px; outline: none; background: rgba(255,255,255,.20); color: #fff; font-size: 13px; box-shadow: inset 0 1px 3px rgba(0,0,0,.08); }
    form input::placeholder { color: rgba(255,255,255,.75); }form input:focus { border-color: rgba(255,255,255,.85); background: rgba(255,255,255,.27); box-shadow: 0 0 0 3px rgba(255,255,255,.12); }
    .submit { position: relative; display: flex; justify-content: center; align-items: center; width: 100%; min-height: 50px; margin: 21px auto 0; padding: 12px 42px; border: 1px solid rgba(255,255,255,.68); border-radius: 11px; background: rgba(255,255,255,.82); color: #274c3b; font-size: 15px; font-weight: 800; cursor: pointer; transition: background .2s, transform .2s; }
    .submit:hover { background: rgba(255,255,255,.94); transform: translateY(-1px); }.submit span { position: absolute; right: 15px; font-size: 18px; }
    .mode-switch { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 9px; margin: 17px auto 0; color: rgba(255,255,255,.9); font-size: 12px; text-align: center; }.switch-button { min-width: 104px; min-height: 38px; padding: 8px 17px; border: 1px solid rgba(255,255,255,.68); border-radius: 9px; background: rgba(255,255,255,.13); color: #fff; font-size: 13px; font-weight: 800; cursor: pointer; transition: background .2s, transform .2s; }.switch-button:hover { background: rgba(255,255,255,.25); transform: translateY(-1px); }
    .demo-note { margin: 16px 0 0; color: rgba(255,255,255,.78); font-size: 10px; text-align: center; }.error { margin: 10px 0 0; color: #fff; background: rgba(123, 32, 27, .42); border: 1px solid rgba(255,255,255,.25); border-radius: 8px; padding: 8px 10px; font-size: 12px; }
    @media (max-width: 480px) { .login-page { padding: 16px 14px; background-attachment: scroll; }.glass-card { padding: 25px 22px 22px; max-height: calc(100vh - 24px); }.card-heading { margin-bottom: 19px; }.card-heading h1 { font-size: 26px; } }
    @media (max-height: 650px) { .glass-card { padding-top: 20px; padding-bottom: 18px; }.card-heading { margin-bottom: 14px; }.brand-mark { height: 36px; font-size: 40px; line-height: 34px; }.card-heading h1 { margin: 6px 0; }.card-heading p { font-size: 12px; }form label { margin-top: 11px; }.submit { margin-top: 15px; } }
  `]
})
export class LoginComponent {
  private profileService = inject(ProfileService);
  private api = inject(ApiService);
  private router = inject(Router);
  registro = signal(false);
  correo = '';
  clave = '';
  nombreRegistro = '';
  correoRegistro = '';
  claveRegistro = '';
  confirmarClave = '';
  error = signal('');

  mostrarRegistro() {
    this.error.set('');
    this.registro.set(true);
  }

  mostrarLogin() {
    this.error.set('');
    this.registro.set(false);
  }

  entrar() {
    if (!this.correo.trim() || !this.clave) {
      this.error.set('Ingresa tu correo y contraseña para continuar.');
      return;
    }

    this.error.set('');
    this.api.login({
      correo: this.correo.trim(),
      password: this.clave
    }).subscribe({
      next: (usuario: any) => {
        this.profileService.login(usuario.nombre, usuario.correo);
        this.router.navigateByUrl('/dashboard');
      },
      error: (err) => {
        this.error.set(err.error?.mensaje || 'Correo o contraseña incorrectos.');
      }
    });
  }

  registrar() {
    if (!this.nombreRegistro.trim() || !this.correoRegistro.trim() || !this.claveRegistro) {
      this.error.set('Completa todos los campos para crear la cuenta.');
      return;
    }
    if (this.claveRegistro.length < 8) {
      this.error.set('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (this.claveRegistro !== this.confirmarClave) {
      this.error.set('Las contraseñas no coinciden.');
      return;
    }

    this.error.set('');
    this.api.registrar({
      nombre: this.nombreRegistro.trim(),
      correo: this.correoRegistro.trim(),
      password: this.claveRegistro
    }).subscribe({
      next: (usuario: any) => {
        this.profileService.login(usuario.nombre, usuario.correo);
        this.router.navigateByUrl('/dashboard');
      },
      error: (err) => {
        this.error.set(err.error?.mensaje || 'No se pudo registrar. Verifica la conexión con el backend.');
      }
    });
  }
}