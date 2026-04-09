# Mejoras propuestas para FixMyCity

Este documento resume las mejoras detectadas tras revisar la base del proyecto. Está ordenado por prioridad para facilitar la implementación.

## Prioridad alta

### 1) Manejo de expiración de sesión
- Detectar de forma explícita cuando el token expira.
- Mostrar una alerta/toast informando que la sesión terminó.
- Redirigir automáticamente a `/login`.
- Limpiar `localStorage` y cualquier estado derivado del usuario.
- Opcional: validar la expiración del JWT antes de que el backend responda con `401`.

**Archivos relacionados:**
- `src/context/AuthContext.jsx`
- `src/api/client.js`
- `src/Components/Privateroute.jsx`
- `src/pages/Login.jsx`

### 2) Toast notifications globales
- Integrar un sistema de toasts para feedback uniforme.
- Mostrar éxito, error y advertencia en acciones importantes.
- Usarlo en login, logout, recuperación de contraseña, guardado de formularios, acciones de notificaciones y generación de reportes.

**Beneficios:**
- Menos incertidumbre para el usuario.
- Mejor UX en acciones asíncronas.
- Sustituye mensajes silenciosos o poco visibles.

### 3) Guardas de rutas más robustas
- No depender solo de que exista `user`.
- Validar rol y permisos por módulo cuando aplique.
- Bloquear acceso directo por URL a pantallas sin permiso.
- Definir una estrategia uniforme para rutas públicas y privadas.

**Archivos relacionados:**
- `src/App.jsx`
- `src/Components/Privateroute.jsx`
- `src/context/AuthContext.jsx`

## Prioridad media

### 4) Limpieza de caché al cerrar sesión
- Vaciar la caché de GET al hacer logout.
- Evitar que datos del usuario anterior sigan visibles en sesión nueva.
- Limpiar también la caché cuando ocurra un `401`.

**Archivos relacionados:**
- `src/api/client.js`
- `src/context/AuthContext.jsx`

### 5) Manejo centralizado de errores
- Evitar `catch` vacíos en pantallas críticas.
- Mostrar mensajes claros en fallos de red o validación.
- Separar errores recuperables de errores críticos.
- Reutilizar un helper común para formatear errores.

**Archivos relacionados:**
- `src/pages/Notificaciones.jsx`
- `src/pages/Reportes.jsx`
- `src/pages/ReporteDetalle.jsx`
- `src/pages/Login.jsx`
- `src/pages/ForgotPassword.jsx`
- `src/pages/ResetPassword.jsx`

### 6) Mejorar estados de carga y vacíos
- Usar loaders o skeletons en vez de textos simples.
- Definir estados vacíos más informativos.
- Añadir botones de reintento cuando una carga falle.

### 7) Consistencia de navegación y layout
- Revisar nombres de archivos y componentes para evitar inconsistencias.
- Homologar la estructura de layout entre páginas.
- Mejorar accesibilidad en modales y botones.

**Archivos relacionados:**
- `src/Components/MainContainer.jsx`
- `src/Components/Navbar.jsx`
- `src/Components/Sidebar.jsx`
- `src/Components/LogoutModal.jsx`

## Prioridad baja pero recomendable

### 8) Corrección de lint y deuda técnica
- Resolver errores de `no-unused-vars`.
- Corregir `useEffect` con `setState` innecesario.
- Ajustar dependencias faltantes en hooks.
- Separar lógica compleja en hooks o utilidades.

### 9) Resolver el conflicto del `README.md`
- El archivo contiene marcadores de merge sin resolver.
- Debe dejarse un README limpio con:
  - descripción del proyecto,
  - instalación,
  - scripts,
  - variables de entorno,
  - estructura básica.

### 10) Rendimiento y tamaño del bundle
- Reducir el tamaño de los chunks grandes.
- Cargar pantallas pesadas con `lazy loading`.
- Importar módulos pesados solo cuando se necesiten.
- Revisar dependencias como `jspdf`, `html2canvas` y `recharts`.

## Sugerencia de orden de implementación

1. Sesión expirada + redirección a login.
2. Sistema de toasts global.
3. Limpieza de caché y mejora del manejo de errores.
4. Guardas de rutas y permisos.
5. Corrección de lint, README y nombres inconsistentes.
6. Optimización de UX y rendimiento.

## Resultado esperado

Con estas mejoras, el proyecto debería:
- dar feedback claro al usuario,
- manejar mejor la expiración de sesión,
- evitar errores silenciosos,
- ser más fácil de mantener,
- y ofrecer una experiencia más consistente y confiable.

