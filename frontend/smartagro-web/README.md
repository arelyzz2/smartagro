# SmartAgro – Frontend (Angular 18)

Requisitos: Node.js 18.19+ / 20 / 22. Puerto: **4200**.

```bash
npm install
npm start
```

Abre http://localhost:4200. Necesita el backend encendido en `http://localhost:8080`
(la URL se cambia en `src/app/core/api.service.ts`, constante `API_HOST`).

## Acceso y perfil

El acceso y el registro de administradores funcionan en modo demostración y guardan la sesión solo
en el navegador. No validan credenciales contra el backend ni reemplazan autenticación de producción.
El perfil se guarda en `localStorage`; las fotos de parcelas son previsualizaciones locales de la
sesión actual. Las capturas del dron sí usan el endpoint del backend. Antes de publicar, integra
autenticación segura y almacenamiento persistente para las fotos de parcelas.

## Estructura

```
src/app
├── core/        api.service.ts, models.ts, profile.service.ts
├── layout/      sidebar (menú verde)
└── pages/       login, dashboard, parcelas, dron, riego, reportes, alertas, configuracion
```

Para producción: `npm run build` (genera `dist/`).
