# 🎬 CINERAMA

Sistema de gestión de cine desarrollado con Spring Boot (Backend) y Angular (Frontend).

## 📁 Estructura del Proyecto

El proyecto está dividido en dos carpetas principales:

```
Cinerama-Backend/
├── backend/          # Backend Spring Boot
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/        # Código Java
│   │   │   └── resources/   # Configuraciones
│   │   └── test/            # Tests
│   ├── pom.xml
│   └── README.md
│
├── frontend/        # Frontend Angular
│   ├── src/
│   │   ├── app/             # Componentes Angular
│   │   └── environments/    # Configuraciones
│   ├── package.json
│   └── README.md
│
└── README.md        # Este archivo
```

## 🚀 Inicio Rápido

### Backend

```bash
cd backend
./mvnw spring-boot:run
```

El backend estará disponible en `http://localhost:8080/api`

### Frontend

```bash
cd frontend
npm install
npm start
```

El frontend estará disponible en `http://localhost:4200`

## 🛠️ Tecnologías

### Backend
- Spring Boot 3.5.5
- Spring Security
- JWT
- JPA/Hibernate
- MySQL / H2

### Frontend
- Angular 18
- Angular Material
- PrimeNG
- TypeScript
- SCSS

## 📚 Documentación

- [API Documentation](./API_DOCUMENTATION.md)
- [Backend README](./backend/README.md)
- [Frontend README](./frontend/README.md)
- [Angular Integration Guide](./ANGULAR_INTEGRATION_GUIDE.md)
- [TMDB Integration](./TMDB_INTEGRATION.md)

## 🎨 Características

- **Autenticación JWT**: Sistema completo de login, registro y recuperación de contraseña
- **Gestión de Películas**: Integración con TMDB, CRUD completo
- **Sistema de Compra**: Selección de asientos y compra de entradas
- **Panel de Admin**: Gestión completa del cine
- **Perfil de Usuario**: Historial de compras y configuración
- **Diseño Responsive**: Optimizado para móvil, tablet y desktop

## 📝 Notas

- El backend usa H2 en memoria por defecto para desarrollo
- Configura MySQL en `backend/src/main/resources/application.properties` para producción
- Ajusta las URLs de la API en `frontend/src/environments/environment.ts`
