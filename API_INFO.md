# API DC Denuncia Ciudadana - Rutas y datos de entrada

Fecha de corte: 2026-04-08

## Convenciones generales

- Base path: `/api`
- Autenticacion: JWT (cookie `jwt` y/o header `Authorization: Bearer <token>` segun cliente)
- Rutas publicas: solo `/api/auth/**`
- Resto de rutas: requieren usuario autenticado (`SecurityConfig`)
- Endpoints paginados: usan `page`, `size`, `sort` (Spring Pageable) cuando aplica

## Rutas disponibles

### Auth (`/api/auth`) - Publico

| Metodo | Ruta | Body | Params | Descripcion |
|---|---|---|---|---|
| POST | `/api/auth/register` | `RegisterRequest` | - | Registro de ciudadano |
| POST | `/api/auth/login` | `LoginRequest` | - | Login y emision de JWT |
| POST | `/api/auth/logout` | - | - | Limpia cookie JWT |
| POST | `/api/auth/forgot-password` | `ForgotPasswordRequest` | - | Solicita codigo de recuperacion |
| POST | `/api/auth/verify-reset-code` | `VerifyResetCodeRequest` | - | Valida codigo y entrega `resetToken` |
| POST | `/api/auth/reset-password` | `ResetPasswordRequest` | - | Cambia la contrasena |

### Users (`/api/users`) - Requiere autenticacion

| Metodo | Ruta | Body | Params | Descripcion |
|---|---|---|---|---|
| GET | `/api/users` | - | `page`,`size`,`sort` (query opcional) | Lista usuarios (servicio exige admin/super admin con modulo Usuarios) |
| GET | `/api/users/volunteers` | - | `page`,`size`,`sort` (query opcional) | Lista voluntarios (admin/super admin con modulo Usuarios) |
| POST | `/api/users` | `AdminRegisterRequest` | - | Crea administrador (solo super admin) |
| PUT | `/api/users/permissions/{userId}` | `UpdateAdminPermissionsRequest` | `userId` (path) | Actualiza modulos de admin (solo super admin) |
| PUT | `/api/users/{id}` | `UpdateUserRequest` | `id` (path) | Actualiza perfil propio |
| PATCH | `/api/users/{id}` | - | `id` (path) | Desactiva usuario (admin/super admin con modulo Usuarios) |
| PATCH | `/api/users/{id}/enable` | - | `id` (path) | Reactiva usuario (admin/super admin con modulo Usuarios) |
| PATCH | `/api/users/disableMyAccount` | `DeactivateAccountRequest` | - | Auto-desactivar cuenta propia |
| GET | `/api/users/{username}` | - | `username` (path) | Obtener usuario por username |
| GET | `/api/users/by-id/{id}` | - | `id` (path) | Obtener usuario por id |

### Reports (`/api/reports`) - Requiere autenticacion

| Metodo | Ruta | Body | Params | Descripcion |
|---|---|---|---|---|
| POST | `/api/reports` | `CreateReportRequest` | - | Crear denuncia |
| GET | `/api/reports/{id}` | - | `id` (path) | Obtener denuncia por id |
| GET | `/api/reports` | - | `page`,`size`,`sort` (query opcional) | Obtener todas (servicio exige admin/super admin con modulo Reportes) |
| GET | `/api/reports/my-reports` | - | `page`,`size`,`sort` (query opcional) | Obtener denuncias del usuario autenticado |
| GET | `/api/reports/municipality/{municipality}` | - | `municipality` (path), `status` (query opcional: `ReportStatus`), `page`,`size`,`sort` (query opcional) | Filtrar por municipio y estado |
| DELETE | `/api/reports/{id}` | - | `id` (path) | Eliminar denuncia |

### Exportables (`/api/exportables`) - Requiere autenticacion

| Metodo | Ruta | Body | Params | Descripcion |
|---|---|---|---|---|
| GET | `/api/exportables/stats/summary` | - | `municipality` (query), `startDate` (query, ISO datetime), `endDate` (query, ISO datetime) | Resumen estadistico por municipio y rango |
| GET | `/api/exportables/stats/squads` | - | `municipality` (query), `startDate` (query, ISO datetime), `endDate` (query, ISO datetime) | Ranking de cuadrillas por casos resueltos |
| GET | `/api/exportables/reports` | - | `municipality` (query), `startDate` (query, ISO datetime), `endDate` (query, ISO datetime), `status` (query opcional) | Dataset exportable de reportes |
| GET | `/api/exportables/reports/filter-by-status` | - | `status` (query), `municipality` (query opcional), `startDate` (query opcional), `endDate` (query opcional) | Filtrado avanzado de reportes por estado |

### Squads (`/api/squads`) - Requiere autenticacion

| Metodo | Ruta | Body | Params | Descripcion |
|---|---|---|---|---|
| GET | `/api/squads` | - | `page`,`size`,`sort` (query opcional) | Listar cuadrillas |
| GET | `/api/squads/{squadId}/removable-members` | - | `squadId` (path) | Ver integrantes removibles (admin/super admin con modulo Cuadrillas) |
| POST | `/api/squads` | `CreateSquadRequest` | - | Crear cuadrilla (admin/super admin con modulo Cuadrillas) |
| PATCH | `/api/squads/leave` | `LeaveSquadRequest` | - | Salir de cuadrilla (usuario autenticado) |
| DELETE | `/api/squads/{squadId}/members/{userId}` | - | `squadId`, `userId` (path) | Remover miembro por admin |
| GET | `/api/squads/{squadId}/available-volunteers` | - | `squadId` (path), `page`,`size`,`sort` (query opcional) | Voluntarios disponibles para agregar |
| POST | `/api/squads/{squadId}/members` | `AddSquadMemberRequest` | `squadId` (path) | Agregar miembro a cuadrilla |
| PUT | `/api/squads/{squadId}/leader` | `ChangeSquadLeaderRequest` | `squadId` (path) | Cambiar lider de cuadrilla |

### Assignments (`/api/assignments`) - Requiere autenticacion

| Metodo | Ruta | Body | Params | Descripcion |
|---|---|---|---|---|
| POST | `/api/assignments` | `AssignReportRequest` | - | Asignar denuncia a cuadrilla (admin/super admin con modulo Reportes) |
| PATCH | `/api/assignments/{assignmentId}/status` | `UpdateReportStatusRequest` | `assignmentId` (path) | Cambiar estado (solo lider de cuadrilla asignada) |
| POST | `/api/assignments/{assignmentId}/close` | `CloseReportRequest` | `assignmentId` (path) | Cerrar con evidencia (solo lider) |
| GET | `/api/assignments` | - | `page`,`size`,`sort` (query opcional) | Listar asignaciones (admin/super admin con modulo Reportes) |
| GET | `/api/assignments/assigned-reports` | - | `page`,`size`,`sort` (query opcional) | Asignaciones del usuario/caso actual |
| POST | `/api/assignments/{assignmentId}/vote` | `VoteReportAssignmentRequest` | `assignmentId` (path) | Votar aceptacion/rechazo |
| GET | `/api/assignments/{assignmentId}/vote-status` | - | `assignmentId` (path) | Estado de votacion |

### Applications (`/api/applications`) - Requiere autenticacion

| Metodo | Ruta | Body | Params | Descripcion |
|---|---|---|---|---|
| POST | `/api/applications/volunteer` | - | - | Postulacion a voluntario |
| POST | `/api/applications/leader` | `LeaderApplicationRequest` | - | Postulacion a lider |
| GET | `/api/applications/my-status` | - | - | Estado de postulacion del usuario autenticado |
| GET | `/api/applications` | - | - | Listar todas las postulaciones (admin/super admin con modulo Usuarios) |
| GET | `/api/applications/pending` | - | - | Listar solo postulaciones pendientes (admin/super admin con modulo Usuarios) |
| PATCH | `/api/applications/{id}/approve` | - | `id` (path) | Aprobar postulacion (admin/super admin con modulo Usuarios) |
| PATCH | `/api/applications/{id}/reject` | - | `id` (path) | Rechazar postulacion (admin/super admin con modulo Usuarios) |

### Notifications (`/api/notifications`) - Requiere autenticacion

| Metodo | Ruta | Body | Params | Descripcion |
|---|---|---|---|---|
| GET | `/api/notifications` | - | `page`,`size`,`sort` (query opcional) | Lista notificaciones del usuario autenticado (mas reciente primero) |
| GET | `/api/notifications/unread-count` | - | - | Cuenta de notificaciones no leidas |
| PATCH | `/api/notifications/{id}/read` | - | `id` (path) | Marca una notificacion como leida (solo el dueno) |
| PATCH | `/api/notifications/read-all` | - | - | Marca todas las notificaciones del usuario como leidas |

### Modules (`/api/modules`) - Requiere autenticacion

| Metodo | Ruta | Body | Params | Descripcion |
|---|---|---|---|---|
| GET | `/api/modules` | - | - | Lista de modulos disponibles |
| GET | `/api/modules/user/{username}` | - | `username` (path) | Modulos asignados a un usuario |

## Request bodies (datos que reciben)

### `RegisterRequest`
```json
{
  "username": "string (3..50)",
  "email": "email valido",
  "password": "string (min 8, mayuscula, minuscula y especial)",
  "municipality": "string"
}
```

### `LoginRequest`
```json
{
  "username": "string",
  "password": "string"
}
```

### `ForgotPasswordRequest`
```json
{
  "email": "email valido"
}
```

### `VerifyResetCodeRequest`
```json
{
  "email": "email valido",
  "code": "string numerico de 4 digitos"
}
```

### `ResetPasswordRequest`
```json
{
  "resetToken": "string",
  "newPassword": "string (min 8, mayuscula, minuscula y especial)",
  "confirmPassword": "string (min 8, mayuscula, minuscula y especial)"
}
```

### `AdminRegisterRequest`
```json
{
  "firstName": "string",
  "lastName": "string",
  "username": "string (3..50)",
  "email": "email valido",
  "password": "string (min 8, mayuscula, minuscula y especial)",
  "municipality": "string",
  "moduleIds": [1, 2]
}
```

### `UpdateAdminPermissionsRequest`
```json
{
  "moduleIds": [1, 2, 3]
}
```

### `UpdateUserRequest`
```json
{
  "username": "string (requerido)",
  "firstName": "string (opcional)",
  "lastName": "string (opcional)",
  "email": "string (requerido)",
  "password": "string (requerido)",
  "municipality": "string (requerido)"
}
```

### `DeactivateAccountRequest`
```json
{
  "password": "string"
}
```

### `CreateReportRequest`
```json
{
  "title": "string (5..150)",
  "description": "string (20..2000)",
  "address": "string (max 255)",
  "municipality": "string (max 100)",
  "latitude": "decimal [-90, 90]",
  "longitude": "decimal [-180, 180]",
  "photos": ["url1", "url2", "url3"]
}
```

### `CreateSquadRequest`
```json
{
  "municipality": "string",
  "description": "string (max 500)",
  "usernames": ["vol1", "vol2", "vol3", "vol4", "vol5"]
}
```

### `AddSquadMemberRequest`
```json
{
  "username": "string"
}
```

### `ChangeSquadLeaderRequest`
```json
{
  "newLeaderUsername": "string"
}
```

### `LeaveSquadRequest`
```json
{
  "password": "string"
}
```

### `LeaderApplicationRequest`
```json
{
  "username": "string"
}
```

### `AssignReportRequest`
```json
{
  "reportId": 1,
  "squadId": 10
}
```

### `VoteReportAssignmentRequest`
```json
{
  "vote": "ACCEPT | REJECT"
}
```

### `UpdateReportStatusRequest`
```json
{
  "status": "REGISTERED | PENDING_VOTE | ACCEPTED | ON_THE_WAY | IN_PROGRESS | CLOSED | REJECTED",
  "notes": "string opcional"
}
```

### `CloseReportRequest`
```json
{
  "photoUrls": ["url1.jpg", "url2.jpg", "url3.png"],
  "comments": "string opcional"
}
```

## Observaciones

- En `CloseReportRequest`, `photoUrls` exige exactamente 3 URLs (min=3, max=3).
- En rutas de `users`, la consulta por username usa `/api/users/{username}` y la consulta por id usa `/api/users/by-id/{id}`.
- En rutas paginadas, los valores por defecto de backend suelen ser `size=20`, `page=0` y `sort` segun endpoint.
