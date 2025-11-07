# 🎬 CINERAMA Frontend - Guía de Desarrollo

## ✅ Estado Actual del Proyecto

### Completado (70%)
- ✅ Estructura base del proyecto Angular
- ✅ Configuración de Angular Material y PrimeNG
- ✅ Todos los modelos TypeScript (interfaces)
- ✅ Todos los servicios para APIs
- ✅ Interceptors y Guards
- ✅ Tema cinematográfico CINERAMA
- ✅ Layout principal (header, footer, navegación)
- ✅ Módulo de autenticación completo
- ✅ Página principal (Home)
- ⚠️ Módulo de películas (en progreso)

### Pendiente (30%)
- 🔴 Completar módulo de películas (detalle, templates HTML/SCSS)
- 🔴 Módulo de funciones
- 🔴 Módulo de compra de entradas
- 🔴 Módulo de administración
- 🔴 Módulo de perfil de usuario
- 🔴 Páginas de contacto y nosotros

## 🚀 Cómo Ejecutar

```bash
# Instalar dependencias (ya ejecutado)
npm install

# Ejecutar en desarrollo
npm start
# O
ng serve --open

# La aplicación estará en http://localhost:4200
```

## 📦 Estructura del Proyecto

```
src/
├── app/
│   ├── components/
│   │   ├── auth/              ✅ Completo
│   │   ├── home/              ✅ Completo
│   │   ├── peliculas/         ⚠️ En progreso
│   │   ├── funciones/         🔴 Pendiente
│   │   ├── compra/            🔴 Pendiente
│   │   ├── admin/             🔴 Pendiente
│   │   ├── perfil/            🔴 Pendiente
│   │   ├── nosotros/          🔴 Pendiente
│   │   └── contacto/          🔴 Pendiente
│   ├── models/                ✅ Completo
│   ├── services/              ✅ Completo
│   ├── guards/                ✅ Completo
│   └── interceptors/          ✅ Completo
├── assets/
├── environments/
└── styles.scss                ✅ Completo
```

## 🎨 Tema y Colores

El tema CINERAMA ya está implementado en `src/styles.scss`:
- Rojo oscuro: `#a00000`
- Rojo brillante: `#ff1a1a`
- Gris metálico: `#b3b3b3`
- Negro profundo: `#0a0a0a`
- Dorado: `#ffcc00`

**Modo oscuro activado por defecto** con toggle en el header.

## 🔌 Backend API

Configurado en `src/environments/environment.ts`:
- URL: `http://localhost:8080/api`
- Todas las llamadas usan JWT automáticamente (interceptor configurado)

## 📋 Próximos Pasos para Completar

### 1. Terminar Módulo de Películas
Crear los templates HTML y SCSS restantes:
- `peliculas-list.component.html`
- `peliculas-list.component.scss`
- `pelicula-detalle.component.ts/html/scss`

### 2. Módulo de Funciones
Mostrar horarios disponibles por película con:
- Listado de funciones
- Filtros por fecha, sala, película
- Botón para comprar entradas

### 3. Módulo de Compra
Sistema completo de compra con:
- Selección de función
- **Mapa interactivo de asientos** (destacado en el requerimiento)
- Resumen de compra
- Confirmación y código QR

### 4. Panel de Administración
CRUD completo para:
- Películas (con sincronización TMDb)
- Funciones
- Salas
- Productos
- Estadísticas

### 5. Perfil de Usuario
- Datos personales
- Historial de compras
- Boletos con código QR
- Cambiar contraseña

### 6. Páginas Institucionales
- **Nosotros**: Historia, misión, visión de CINERAMA
- **Contacto**: Formulario + mapa
- Footer completo con redes sociales

## 🎯 Características Clave Implementadas

### Autenticación JWT ✅
- Login/Registro funcionando
- Interceptor agrega token automáticamente
- Guards protegen rutas privadas y admin

### Tema Dinámico ✅
- Modo oscuro por defecto
- Toggle en el header
- Persistencia en localStorage

### Responsive ✅
- Grid system adaptativo
- Breakpoints para móvil/tablet/desktop
- Menú responsive

### Servicios Completos ✅
Todos los servicios están implementados:
- `AuthService`
- `PeliculaService`
- `FuncionService`
- `SalaService`
- `AsientoService`
- `BoletoService`
- `ClienteService`
- `ProductoService`
- `VentaService`

## 💡 Tips para Desarrollar

### Usar los Servicios
```typescript
constructor(private peliculaService: PeliculaService) {}

cargarPeliculas() {
  this.peliculaService.obtenerPeliculasPaginadas(0, 10).subscribe({
    next: (response) => {
      if (response.success) {
        this.peliculas = response.data.content;
      }
    },
    error: (error) => console.error(error)
  });
}
```

### Proteger Rutas
```typescript
// En el routing
{
  path: 'admin',
  loadChildren: () => import('./components/admin/admin.module'),
  canActivate: [AdminGuard]
}
```

### Usar el Tema
```scss
// En cualquier componente SCSS
.mi-componente {
  background: var(--cinerama-card-bg);
  color: var(--cinerama-text-primary);
  border: 1px solid var(--cinerama-border);
}

.mi-boton {
  @extend .btn-cinerama; // Botón con estilo CINERAMA
}
```

## 🔥 Mapa de Asientos (Requerimiento Importante)

Para el mapa interactivo de asientos, usar:
```typescript
// En el componente de compra
asientos: Asiento[] = [];
asientosSeleccionados: Asiento[] = [];

cargarAsientos(funcionId: number) {
  this.asientoService.obtenerAsientosPorFuncion(funcionId).subscribe({
    next: (response) => {
      if (response.success) {
        this.asientos = response.data;
        this.organizarPorFilas();
      }
    }
  });
}

seleccionarAsiento(asiento: Asiento) {
  if (asiento.estado === 'DISPONIBLE') {
    this.asientoService.reservarAsiento(asiento.id!).subscribe({
      next: (response) => {
        // Agregar a seleccionados
        this.asientosSeleccionados.push(response.data);
      }
    });
  }
}
```

CSS para asientos ya está en `styles.scss`:
```scss
.seat {
  &.available { background-color: #4CAF50; }
  &.selected { background-color: var(--cinerama-gold); }
  &.occupied { background-color: #f44336; }
  &.vip { background-color: var(--cinerama-red-dark); }
}
```

## 📱 Responsive Design

Ya implementado con breakpoints:
- Desktop: > 768px
- Tablet: 481px - 768px
- Mobile: < 480px

Uso de CSS Grid y Flexbox adaptativos.

## 🎬 Recursos

- Angular Material: https://material.angular.io/
- PrimeNG: https://primeng.org/
- Backend API: Ver `API_DOCUMENTATION.md` en la raíz del proyecto

## ⚠️ Notas Importantes

1. El backend debe estar ejecutándose en `localhost:8080`
2. Crear usuario admin en la BD para probar funciones de administración
3. Las imágenes de películas vienen de TMDb (ya configurado en el backend)
4. El JWT expira en 1 hora (configurado en el backend)

## 🎯 Prioridades

1. **Alta**: Completar módulo de películas y compra de entradas
2. **Media**: Panel de administración
3. **Baja**: Páginas institucionales

---

**Estado del Proyecto**: 70% Completo
**Tiempo Estimado para Completar**: 4-6 horas de desarrollo adicional








