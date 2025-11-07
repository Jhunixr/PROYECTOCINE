# Cinerama Backend

Backend del proyecto Cinerama desarrollado con Spring Boot.

## Requisitos

- Java 21
- Maven 3.6+
- MySQL (opcional, también soporta H2 para desarrollo)

## Configuración

1. Configura la base de datos en `src/main/resources/application.properties`
2. Ajusta las configuraciones de CORS según tu entorno

## Ejecutar

```bash
# Compilar y ejecutar
./mvnw spring-boot:run

# O en Windows
mvnw.cmd spring-boot:run
```

## Estructura del Proyecto

```
backend/
├── src/
│   ├── main/
│   │   ├── java/com/utp/cinerama/
│   │   │   ├── config/          # Configuraciones (Security, JWT, etc.)
│   │   │   ├── controller/      # Controladores REST
│   │   │   ├── dto/             # Data Transfer Objects
│   │   │   ├── exception/       # Manejo de excepciones
│   │   │   ├── model/           # Entidades JPA
│   │   │   ├── repository/      # Repositorios JPA
│   │   │   ├── security/        # Seguridad
│   │   │   ├── service/         # Lógica de negocio
│   │   │   └── util/            # Utilidades
│   │   └── resources/
│   │       └── application.properties
│   └── test/                    # Tests
├── pom.xml
└── mvnw
```

## API

El backend expone una API REST en `http://localhost:8080/api`

Para más información, consulta `API_DOCUMENTATION.md` en la raíz del proyecto.




