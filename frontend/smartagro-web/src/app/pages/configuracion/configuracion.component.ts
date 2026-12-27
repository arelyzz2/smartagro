import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { API_HOST } from '../../core/api.service';
import { ProfileService, UserProfile } from '../../core/profile.service';

@Component({
  selector: 'app-configuracion',
  standalone: true,
  imports: [FormsModule],
  template: `
    <h1 class="page-title">Mi perfil</h1>
    <p class="page-sub">Personaliza tus datos y la forma en que aparece tu cuenta.</p>

    <div class="profile-layout">
      <section class="card identity">
        <div class="avatar-wrap">
          @if (perfil.avatar) { <img [src]="perfil.avatar" alt="Foto de perfil"> }
          @else { <div class="avatar-placeholder">{{ iniciales() }}</div> }
          <label for="avatar-input" class="avatar-edit" title="Cambiar foto">✎</label>
          <input id="avatar-input" type="file" accept="image/*" (change)="seleccionarAvatar($event)" hidden>
        </div>
        <h2>{{ perfil.nombre || 'Tu nombre' }}</h2>
        <p>{{ perfil.rol || 'Perfil' }}</p>
        <span class="online"><i></i> Cuenta activa</span>
        <div class="identity-note">🌱 <span>Tu perfil ayuda a identificar quién monitorea cada cultivo.</span></div>
      </section>

      <section class="card form-card">
        <div class="section-heading"><span class="heading-icon">👤</span><div><h3>Datos personales</h3><p>Actualiza tu información de contacto y perfil.</p></div></div>
        <div class="fields">
          <label>Nombre completo<input name="nombre" [(ngModel)]="perfil.nombre" placeholder="Tu nombre"></label>
          <label>Correo electrónico<input name="correo" [(ngModel)]="perfil.correo" type="email" placeholder="nombre@ejemplo.com"></label>
          <label>Teléfono<input name="telefono" [(ngModel)]="perfil.telefono" type="tel" placeholder="+51 999 999 999"></label>
          <label>Organización<input name="organizacion" [(ngModel)]="perfil.organizacion" placeholder="Nombre de tu organización"></label>
          <label>Tipo de acceso<input name="rol" [ngModel]="perfil.rol" readonly></label>
        </div>
        @if (mensaje()) { <p class="feedback" role="status">{{ mensaje() }}</p> }
        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        <div class="actions"><span>Los cambios se guardan en este navegador.</span><button class="btn" (click)="guardar()">Guardar cambios</button></div>
      </section>
    </div>

    <section class="card settings-card">
      <div class="section-heading"><span class="heading-icon">⚙️</span><div><h3>Configuración del sistema</h3><p>Parámetros de operación de SmartAgro.</p></div></div>
      <div class="settings-grid">
        <div><small>URL del backend</small><strong>{{ host }}/api</strong></div>
        <div><small>Umbral de riego</small><strong>Humedad &lt; 30% <i>→ Riego</i></strong></div>
        <div><small>Umbral de revisión</small><strong>30% a 59% <i>→ Revisar</i></strong></div>
        <div><small>Estado normal</small><strong>≥ 60% <i>→ Normal</i></strong></div>
        <div><small>Duración de un riego</small><strong>12 minutos <i>· 20 L/min por zona</i></strong></div>
      </div>
    </section>
  `,
  styles: [`
    .profile-layout { display: grid; grid-template-columns: minmax(210px, .7fr) 2fr; gap: 18px; align-items: start; }
    .identity { text-align: center; padding: 28px 20px; background: linear-gradient(160deg, #fff, #f1f8f2); }
    .avatar-wrap { position: relative; width: 104px; height: 104px; margin: 0 auto 14px; }
    .avatar-wrap img, .avatar-placeholder { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
    .avatar-placeholder { display: grid; place-items: center; background: linear-gradient(145deg, #1d8051, #80b85b); color: #fff; font-size: 32px; font-weight: 700; }
    .avatar-edit { position: absolute; right: 0; bottom: 1px; border-radius: 50%; background: #fff; color: #14573a; box-shadow: 0 2px 8px #17302a2b; width: 32px; height: 32px; display: grid; place-items: center; cursor: pointer; }
    .identity h2 { margin: 8px 0 3px; font-size: 20px; }.identity > p { margin: 0 0 14px; color: var(--suave); font-size: 13px; }
    .online { display: inline-flex; gap: 6px; align-items: center; color: #258153; background: #e6f4ea; padding: 6px 11px; border-radius: 30px; font-size: 12px; font-weight: 700; }.online i { width: 7px; height: 7px; border-radius: 50%; background: #36a568; }
    .identity-note { border-top: 1px solid #e3ebe5; margin-top: 24px; padding-top: 16px; text-align: left; display: flex; gap: 9px; color: #64756b; line-height: 1.45; font-size: 12px; }
    .section-heading { display: flex; gap: 12px; align-items: center; margin-bottom: 20px; }.heading-icon { width: 42px; height: 42px; display: grid; place-items: center; background: #e9f5ec; border-radius: 12px; font-size: 20px; }
    .section-heading h3 { margin: 0 0 3px; }.section-heading p { color: var(--suave); font-size: 13px; margin: 0; }
    .fields { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }.fields label { color: #40564b; font-size: 12px; font-weight: 700; }
    .fields input { display: block; width: 100%; margin-top: 7px; }.actions { margin-top: 22px; display: flex; justify-content: space-between; align-items: center; gap: 14px; }.actions span { color: var(--suave); font-size: 12px; }
    .feedback { color: #227a4d; font-size: 13px; }.error { color: #b33227; font-size: 13px; }
    .settings-card { margin-top: 18px; }.settings-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .settings-grid > div { background: #f7faf8; border: 1px solid #e8efea; border-radius: 12px; padding: 14px; }.settings-grid small { display: block; color: var(--suave); margin-bottom: 7px; }.settings-grid strong { font-size: 13px; }.settings-grid i { color: #368457; font-style: normal; }
    @media (max-width: 760px) { .profile-layout { grid-template-columns: 1fr; }.fields { grid-template-columns: 1fr; }.settings-grid { grid-template-columns: 1fr 1fr; }.actions { align-items: flex-start; flex-direction: column; } }
  `]
})
export class ConfiguracionComponent {
  private profileService = inject(ProfileService);
  host = API_HOST;
  perfil: UserProfile = { ...this.profileService.profile() };
  mensaje = signal('');
  error = signal('');

  iniciales() {
    return this.perfil.nombre.split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase();
  }

  seleccionarAvatar(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    this.error.set('');
    this.mensaje.set('');
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.error.set('Selecciona un archivo de imagen válido.');
      return;
    }
    if (file.size > 1_500_000) {
      this.error.set('La foto debe pesar menos de 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => this.perfil.avatar = String(reader.result);
    reader.onerror = () => this.error.set('No se pudo leer la imagen seleccionada.');
    reader.readAsDataURL(file);
  }

  guardar() {
    this.error.set('');
    this.mensaje.set('');
    if (!this.perfil.nombre.trim() || !this.perfil.correo.trim()) {
      this.error.set('El nombre y el correo son obligatorios.');
      return;
    }
    try {
      this.profileService.saveProfile({ ...this.perfil, nombre: this.perfil.nombre.trim(), correo: this.perfil.correo.trim() });
      this.mensaje.set('Perfil actualizado correctamente.');
    } catch {
      this.error.set('No se pudieron guardar los cambios en el navegador.');
    }
  }
}
