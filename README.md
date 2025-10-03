API Multi-Tenant con NestJS, DDD y Arquitectura Hexagonal
Este proyecto es una implementación base para una API robusta, escalable y multi-tenant utilizando NestJS. La arquitectura se basa en los principios de Domain-Driven Design (DDD) y la Arquitectura Hexagonal para lograr un sistema desacoplado, mantenible y fácil de testear.

1. Patrón de Diseño y Arquitectura
Se ha elegido una combinación de Arquitectura Hexagonal y DDD Lite por las siguientes razones:

Separación de incumbencias: La lógica de negocio (el dominio) no depende de detalles externos como la base de datos, frameworks de API o servicios de terceros. Esto se logra mediante "puertos" (interfaces) y "adaptadores" (implementaciones concretas).

Testeabilidad: Al estar el dominio aislado, se pueden realizar pruebas unitarias sobre la lógica de negocio sin necesidad de levantar una base de datos o un servidor web.

Escalabilidad y Mantenibilidad: Es más fácil cambiar o añadir nuevas tecnologías (ej. cambiar de REST a GraphQL, o de MySQL a PostgreSQL) sin afectar el núcleo de la aplicación.

Estructura de Directorios
La estructura está organizada por dominios o módulos de negocio:

src
├── main.ts                 # Punto de entrada de la aplicación
├── app.module.ts           # Módulo raíz
│
├── - 📂 auth/               # Dominio de Autenticación
│   ├── - 📂 application/     # Lógica de aplicación (casos de uso)
│   │   ├── - 📂 commands/
│   │   ├── - 📂 queries/
│   │   └── - 📄 auth.service.ts
│   ├── - 📂 domain/           # Lógica de negocio pura (entidades, interfaces)
│   │   ├── - 📄 entities/
│   │   └── - 📄 repositories/auth.repository.interface.ts
│   ├── - 📂 infrastructure/   # Implementación de detalles técnicos
│   │   ├── - 📄 controllers/auth.controller.ts
│   │   ├── - 📄 strategies/jwt.strategy.ts
│   │   └── - 📄 repositories/auth.repository.ts
│   └── - 📄 auth.module.ts
│
├── - 📂 users/               # Dominio de Usuarios (estructura similar)
├── - 📂 companies/           # Dominio de Empresas (estructura similar)
├── - 📂 tenancy/             # Lógica para manejar el multi-tenant
│
└── - 📂 shared/              # Módulos y utilidades compartidas
    ├── - 📂 config/          # Configuración de la aplicación (BD, JWT, etc.)
    ├── - 📂 database/        # Configuración de la conexión a la BD
    └── - 📂 decorators/      # Decoradores personalizados

2. Configuración del Entorno
Prerrequisitos
Node.js (v18 o superior)

NPM o Yarn

Docker y Docker Compose (recomendado para la base de datos)

Una base de datos MySQL 8 corriendo (puedes usar el db.sql proporcionado para crear las tablas).

Pasos de Instalación
Clonar el repositorio (o crear los archivos):

# En un proyecto nuevo de NestJS
nest new mi-api-multitenant
cd mi-api-multitenant
# Luego, crea la estructura de archivos como se describe arriba.

Instalar dependencias:

npm install

Instalar dependencias adicionales para este proyecto:

npm install @nestjs/typeorm typeorm mysql2 @nestjs/config @nestjs/jwt passport-jwt @nestjs/passport bcrypt class-validator class-transformer
npm install -D @types/passport-jwt @types/bcrypt

Configurar variables de entorno:

Crea una copia del archivo .env.example y renómbrala a .env.

Modifica el archivo .env con tus credenciales de la base de datos y un secreto para JWT.

# .env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=secret
DB_DATABASE=multi_tenant_auth_db

JWT_SECRET=tu_super_secreto_aqui
JWT_EXPIRATION_TIME=3600s

Ejecutar la base de datos:

Asegúrate de que tu servidor MySQL esté corriendo.

Crea una base de datos con el nombre que especificaste en DB_DATABASE.

Ejecuta el script db.sql en esa base de datos para crear todas las tablas y datos iniciales.

3. Ejecutar la Aplicación
# Modo desarrollo con hot-reload
npm run start:dev

La API estará disponible en http://localhost:3000.

4. Endpoints Principales de Autenticación
POST /auth/register: Registrar un nuevo usuario y su primera empresa.

Body: { "firstName", "lastName", "email", "password", "companyName" }

POST /auth/login: Iniciar sesión.

Body: { "email", "password", "companyUuid" }

El companyUuid es necesario para saber en qué "tenant" está iniciando sesión el usuario. La respuesta incluirá un access_token JWT.

GET /profile: Obtener el perfil del usuario autenticado.

Headers: Authorization: Bearer <access_token>

5. Lógica Multi-Tenant
El multi-tenancy se maneja a nivel de solicitud.

Al hacer login, el usuario especifica a qué empresa (companyUuid) quiere acceder.

El access_token (JWT) generado contiene el userId y el companyId.

Un guard global (TenancyGuard) se encarga de leer el companyId del token en cada solicitud protegida.

Esta información del "tenant" se adjunta al objeto request para que los servicios y repositorios puedan filtrar los datos y asegurar que un usuario solo vea la información de su empresa.