# Prueba Técnica - Desarrollador SSR Node.js

## Descripción General

Este proyecto implementa un sistema CRUD completo que maneja usuarios y mantiene un historial completo de cambios, implementando tanto base de datos relacional (PostgreSQL) como NoSQL (MongoDB). El sistema incluye integración con Twilio para envío de notificaciones por SMS, WhatsApp y llamadas telefónicas.

## Características Principales

- ✅ **CRUD completo de usuarios** con validación de datos
- ✅ **Dual database architecture**: PostgreSQL (Sequelize) + MongoDB (Mongoose)
- ✅ **Sistema de historial automático** que registra todos los cambios
- ✅ **Integración con Twilio** para SMS, WhatsApp y llamadas
- ✅ **Validación robusta** con class-validator
- ✅ **Manejo de errores** comprehensivo
- ✅ **API RESTful** con endpoints documentados

## Stack Tecnológico

- **Framework**: NestJS
- **Base de Datos Relacional**: PostgreSQL con Sequelize
- **Base de Datos NoSQL**: MongoDB con Mongoose
- **Validación**: class-validator y class-transformer
- **Comunicaciones**: Twilio SDK
- **Lenguaje**: TypeScript

## Instalación

```bash
# Instalar dependencias
$ npm install --legacy-peer-deps

# Configurar variables de entorno (ver sección de configuración)
$ cp .env.example .env
```

## Configuración

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
# Base de datos PostgreSQL
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=password
POSTGRES_DB_NAME=uk_challenge

# Base de datos MongoDB
MONGODB_URI=mongodb://localhost:27017/uk_challenge

# Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_WHATSAPP_NUMBER=+1234567890

# Application
NODE_ENV=development
PORT=3000
```

## Ejecución

```bash
# Desarrollo
$ npm run dev

# Producción
$ npm run start:prod

# Modo debug
$ npm run start:debug
```

La aplicación estará disponible en: `http://localhost:3000/api`

## API Endpoints

### Usuarios

| Método | Endpoint                 | Descripción                    |
| ------ | ------------------------ | ------------------------------ |
| POST   | `/api/users`             | Crear nuevo usuario            |
| GET    | `/api/users`             | Listar todos los usuarios      |
| GET    | `/api/users/:id`         | Obtener usuario por ID         |
| PUT    | `/api/users/:id`         | Actualizar usuario             |
| DELETE | `/api/users/:id`         | Eliminar usuario (lógico)      |
| GET    | `/api/users/:id/history` | Obtener historial de cambios   |
| POST   | `/api/users/:id/notify`  | Enviar notificación al usuario |

### Ejemplos de Uso

#### Crear Usuario

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Juan Pérez",
    "email": "juan@example.com",
    "phone": "+1234567890",
  }'
```

#### Enviar SMS

```bash
curl -X POST http://localhost:3000/api/users/{user_id}/notify \
  -H "Content-Type: application/json" \
  -d '{
    "type": "SMS",
    "message": "Hola! Este es un mensaje de prueba."
  }'
```

#### Enviar WhatsApp

```bash
curl -X POST http://localhost:3000/api/users/{user_id}/notify \
  -H "Content-Type: application/json" \
  -d '{
    "type": "WHATSAPP",
    "message": "Hola! Este es un mensaje de WhatsApp."
  }'
```

## Decisiones de Modelado

### Base de Datos Relacional (PostgreSQL con Sequelize)

**Tabla `users`:**

- `id`: UUID como clave primaria para mejor distribución
- `name`, `email`, `phone`: Campos obligatorios según requerimientos
- `department`: Campo adicional para mayor flexibilidad
- `status`: Para implementar eliminación lógica
- `createdAt`, `updatedAt`: Timestamps automáticos

**Tabla `user_history`:**

- `id`: UUID como clave primaria
- `userId`: Referencia al usuario
- `action`: Enum (CREATE, UPDATE, DELETE)
- `changedFields`: Array de campos modificados
- `previousValues`, `newValues`: JSONB para flexibilidad
- `description`: Campo descriptivo opcional

### Base de Datos NoSQL (MongoDB)

**Colección `users`:**

- Estructura similar a PostgreSQL pero optimizada para MongoDB
- `_id`: ObjectId nativo de MongoDB
- Timestamps automáticos con `{ timestamps: true }`

**Colección `user_history`:**

- `userId`: ObjectId referenciando al usuario
- Estructura de documentos optimizada para consultas eficientes
- Índices en `userId` y `createdAt` para mejor rendimiento

## Arquitectura

### Organización del Código

```
src/
├── modules/
│   └── user/
│       ├── controllers/          # Controladores REST
│       ├── services/            # Lógica de negocio
│       ├── entities/            # Entidades Sequelize
│       ├── schemas/             # Esquemas Mongoose
│       ├── dto/                 # Data Transfer Objects
│       └── providers/           # Configuración de bases de datos
├── app.module.ts               # Módulo principal
└── main.ts                     # Punto de entrada
```

### Separación de Responsabilidades

- **Controllers**: Manejo de requests/responses HTTP
- **Services**: Lógica de negocio y coordinación entre bases de datos
- **Entities/Schemas**: Definición de modelos de datos (Sequelize + Mongoose)
- **DTOs**: Validación y transformación de datos
- **Providers**: Configuración e inyección de dependencias

## Sistema de Historial

### Características

1. **Automatización completa**: Se registra automáticamente en cada operación
2. **Dual tracking**: Historial en ambas bases de datos
3. **Detalle granular**: Registra campos específicos que cambiaron
4. **Valores anteriores y nuevos**: Para auditoría completa
5. **Tipos de acción**: CREATE, UPDATE, DELETE

### Implementación

```typescript
// Ejemplo de registro automático
await this.createHistoryRecord(
  userId,
  ActionType.UPDATE,
  ['name', 'email'], // Campos que cambiaron
  { name: 'Juan', email: 'old@email.com' }, // Valores anteriores
  { name: 'Juan Carlos', email: 'new@email.com' }, // Valores nuevos
  'User updated profile',
);
```

## Integración con Twilio

### Funcionalidades Implementadas

1. **SMS**: Envío de mensajes de texto
2. **WhatsApp**: Mensajes a través de WhatsApp Business API
3. **Llamadas**: Llamadas automáticas con mensaje de voz

### Configuración Requerida

- Cuenta de Twilio activa
- Número de teléfono verificado
- Credenciales de API (Account SID y Auth Token)
- Para WhatsApp: Número de WhatsApp Business verificado

## Desafíos y Soluciones

### 1. Sincronización entre Bases de Datos

**Desafío**: Mantener consistencia entre PostgreSQL y MongoDB
**Solución**: Transacciones coordinadas en el service layer con rollback manual en caso de error

### 2. Historial Automático

**Desafío**: Registrar cambios sin afectar performance
**Solución**: Operaciones asíncronas y detección inteligente de campos modificados

### 3. Validación de Datos

**Desafío**: Validación robusta en múltiples capas
**Solución**: DTOs con class-validator y pipes globales de NestJS

### 4. Manejo de Errores

**Desafío**: Errores consistentes entre diferentes bases de datos
**Solución**: Excepciones personalizadas y manejo centralizado

## Mejoras Futuras

Con más tiempo, implementaría:

1. **Autenticación y Autorización**: JWT tokens y roles de usuario
2. **Paginación**: Para listados grandes de usuarios
3. **Filtros y Búsqueda**: Query parameters avanzados
4. **Logging**: Sistema de logs estructurado
5. **Testing**: Tests unitarios y de integración
6. **Documentación**: Swagger/OpenAPI automática
7. **Rate Limiting**: Protección contra abuso de API
8. **Caching**: Redis para mejorar performance
9. **Monitoring**: Métricas y health checks
10. **Docker**: Containerización para deployment

## Testing

```bash
# Tests unitarios
$ npm run test

# Tests e2e
$ npm run test:e2e

# Coverage
$ npm run test:cov
```

## Scripts Disponibles

```bash
npm run build          # Compilar para producción
npm run format         # Formatear código
npm run start          # Iniciar aplicación
npm run dev            # Modo desarrollo con hot reload
npm run start:debug    # Modo debug
npm run start:prod     # Modo producción
npm run lint           # Linter
npm run test           # Correr tests unitarios
npm run test:watch     # Correr tests unitarios en modo watch
npm run test:cov       # Correr tests y generar coverage
npm run test:debug     # Correr tests en modo debug
npm run test:e2e       # Correr tests e2e
```

## Estructura de Respuesta de API

Todas las respuestas siguen un formato consistente:

```json
{
  "success": true,
  "message": "Operación exitosa",
  "data": { ... },
  "count": 10  // Solo en listados
}
```

## Consideraciones de Seguridad

- Validación estricta de inputs
- Sanitización de datos
- Manejo seguro de credenciales de Twilio
- Eliminación lógica en lugar de física
- Rate limiting recomendado para producción

## Licencia

Este proyecto es parte de una prueba técnica y está destinado únicamente para evaluación.
