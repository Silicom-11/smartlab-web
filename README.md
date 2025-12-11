# SmartLab Frontend - React + Vite + TailwindCSS v4# React + TypeScript + Vite



Sistema de gestión de laboratorios y reservas de estaciones - Frontend moderno.This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.



## 🚀 Stack TecnológicoCurrently, two official plugins are available:



- **React 18** - Biblioteca UI- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh

- **Vite 5** - Build tool y dev server- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

- **TailwindCSS v4** - Utility-first CSS framework

- **React Router v6** - Navegación## React Compiler

- **Zustand** - State management

- **Axios** - Cliente HTTPThe React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

- **date-fns** - Manejo de fechas

- **Lucide React** - Iconos## Expanding the ESLint configuration

- **QRCode.react** - Generación de códigos QR

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

## 📦 Instalación

```js

```bashexport default defineConfig([

# Instalar dependencias  globalIgnores(['dist']),

npm install  {

    files: ['**/*.{ts,tsx}'],

# Configurar variables de entorno    extends: [

cp .env.example .env      // Other configs...



# Editar .env y agregar la URL del backend      // Remove tseslint.configs.recommended and replace with this

VITE_API_URL=http://localhost:5000/api      tseslint.configs.recommendedTypeChecked,

```      // Alternatively, use this for stricter rules

      tseslint.configs.strictTypeChecked,

## 🏃‍♂️ Ejecutar en Desarrollo      // Optionally, add this for stylistic rules

      tseslint.configs.stylisticTypeChecked,

```bash

npm run dev      // Other configs...

```    ],

    languageOptions: {

El servidor de desarrollo estará disponible en: http://localhost:5173      parserOptions: {

        project: ['./tsconfig.node.json', './tsconfig.app.json'],

## 🏗️ Build para Producción        tsconfigRootDir: import.meta.dirname,

      },

```bash      // other options...

npm run build    },

npm run preview  # Previsualizar build  },

```])

```

## 📂 Estructura del Proyecto

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```

src/```js

├── components/          # Componentes React// eslint.config.js

│   ├── layout/         # Layout y navegaciónimport reactX from 'eslint-plugin-react-x'

│   │   ├── Navbar.jsximport reactDom from 'eslint-plugin-react-dom'

│   │   ├── Layout.jsx

│   │   └── ProtectedRoute.jsxexport default defineConfig([

│   └── ui/             # Componentes UI reutilizables  globalIgnores(['dist']),

│       ├── Button.jsx  {

│       ├── Card.jsx    files: ['**/*.{ts,tsx}'],

│       ├── Input.jsx    extends: [

│       ├── Badge.jsx      // Other configs...

│       ├── Modal.jsx      // Enable lint rules for React

│       ├── Spinner.jsx      reactX.configs['recommended-typescript'],

│       └── Alert.jsx      // Enable lint rules for React DOM

├── pages/              # Páginas de la aplicación      reactDom.configs.recommended,

│   ├── auth/          # Autenticación    ],

│   │   ├── LoginPage.jsx    languageOptions: {

│   │   └── RegisterPage.jsx      parserOptions: {

│   ├── labs/          # Laboratorios        project: ['./tsconfig.node.json', './tsconfig.app.json'],

│   │   ├── LabsPage.jsx        tsconfigRootDir: import.meta.dirname,

│   │   └── LabDetailPage.jsx      },

│   ├── reservations/  # Reservas      // other options...

│   │   ├── ReservationPage.jsx    },

│   │   └── MyReservationsPage.jsx  },

│   └── HomePage.jsx   # Dashboard principal])

├── services/          # Servicios API```

│   ├── api.js        # Configuración Axios
│   ├── authService.js
│   ├── labService.js
│   ├── stationService.js
│   └── reservationService.js
├── store/            # Estado global
│   └── authStore.js  # Zustand store
├── utils/            # Utilidades
│   ├── dateUtils.js  # Helpers de fechas
│   └── helpers.js    # Helpers generales
├── App.jsx           # Componente raíz con router
├── main.tsx          # Entry point
└── index.css         # Estilos globales + TailwindCSS v4
```

## 🎨 Páginas Implementadas

### Autenticación
- **LoginPage** (`/login`) - Inicio de sesión
- **RegisterPage** (`/register`) - Registro de usuarios

### Dashboard
- **HomePage** (`/`) - Dashboard con estadísticas y accesos rápidos

### Laboratorios
- **LabsPage** (`/labs`) - Listado de laboratorios con búsqueda
- **LabDetailPage** (`/labs/:id`) - Detalle del laboratorio con estaciones

### Reservas
- **ReservationPage** (`/reserve/:labId/:stationId`) - Crear nueva reserva
- **MyReservationsPage** (`/my-reservations`) - Gestionar mis reservas

## 🔐 Autenticación

El sistema utiliza JWT (JSON Web Tokens) para autenticación:

1. El usuario inicia sesión con email/password
2. El backend devuelve un token JWT
3. El token se guarda en localStorage
4. Todas las peticiones incluyen el token en el header `Authorization`
5. Las rutas protegidas validan el token antes de renderizar

### Credenciales de Prueba

Después de ejecutar `npm run seed` en el backend:

**Estudiante:**
- Email: `juan.perez@smartlab.com`
- Password: `Student123!`

**Profesor:**
- Email: `carlos.rodriguez@smartlab.com`
- Password: `Teacher123!`

**Administrador:**
- Email: `admin@smartlab.com`
- Password: `Admin123!`

## 🎯 Funcionalidades Principales

### Para Estudiantes/Profesores:
- ✅ Navegar laboratorios disponibles
- ✅ Ver detalles y estaciones de cada laboratorio
- ✅ Buscar laboratorios por nombre, código o ubicación
- ✅ Crear reservas para estaciones disponibles
- ✅ Ver mis reservas activas, pendientes y completadas
- ✅ Hacer check-in dentro de la ventana de tiempo (±15 min)
- ✅ Hacer check-out al finalizar
- ✅ Cancelar reservas pendientes o activas
- ✅ Ver código QR de cada reserva

### Sistema de Estados:
- **Estaciones:**
  - 🟢 Libre - Disponible para reservar
  - 🟡 Reservada - Reservada pero sin check-in
  - 🔴 Ocupada - En uso (check-in realizado)

- **Reservas:**
  - 🟡 Pendiente - Reservada, esperando check-in
  - 🔵 Activa - Check-in realizado, en uso
  - 🟢 Completada - Check-out realizado
  - 🔴 Cancelada - Cancelada por el usuario
  - ⚫ No Show - No se hizo check-in a tiempo

## 🛠️ Componentes UI

Todos los componentes UI están en `src/components/ui/`:

### Button
Variantes: `primary`, `secondary`, `danger`, `success`, `outline`, `ghost`
Tamaños: `sm`, `md`, `lg`

```jsx
<Button variant="primary" size="md" onClick={handleClick}>
  Click me
</Button>
```

### Card
Estructura de tarjeta con header, contenido y footer:

```jsx
<Card>
  <CardHeader>
    <CardTitle>Título</CardTitle>
  </CardHeader>
  <CardContent>Contenido</CardContent>
  <CardFooter>Footer</CardFooter>
</Card>
```

### Input
Campo de entrada con label y manejo de errores:

```jsx
<Input
  label="Email"
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error={errors.email}
/>
```

### Badge
Etiquetas de estado con variantes de color:

```jsx
<Badge variant="success">Completada</Badge>
<Badge variant="warning">Pendiente</Badge>
<Badge variant="danger">Cancelada</Badge>
<Badge variant="info">Activa</Badge>
```

### Modal
Modal genérico con diferentes tamaños:

```jsx
<Modal
  isOpen={isOpen}
  onClose={handleClose}
  title="Título del Modal"
  size="md"
>
  Contenido del modal
</Modal>
```

### Spinner
Loading indicator:

```jsx
<Spinner size="md" />
<LoadingScreen /> // Pantalla completa
```

### Alert
Mensajes de alerta con auto-cierre:

```jsx
<Alert type="success" message="Operación exitosa" />
<Alert type="error" message="Error al guardar" />
```

## 📱 Responsive Design

El diseño es completamente responsive con breakpoints:

- **Mobile**: < 768px (1 columna)
- **Tablet**: 768px - 1024px (2 columnas)
- **Desktop**: 1024px - 1280px (3 columnas)
- **Wide**: > 1280px (4 columnas)

El navbar se convierte en menú hamburguesa en dispositivos móviles.

## 🎨 TailwindCSS v4

Este proyecto usa **TailwindCSS v4** con la nueva sintaxis:

- ✅ `@import "tailwindcss"` en lugar de `@tailwind` directives
- ✅ `@theme` para definir variables de diseño
- ✅ `@tailwindcss/postcss` plugin en lugar de `tailwindcss`
- ✅ Clases de utilidad estándar de Tailwind
- ✅ Clases CSS personalizadas para componentes comunes

### Colores Personalizados

El tema usa una paleta de colores "primary" personalizada (azul):

```css
--color-primary-500: #3b82f6;
--color-primary-600: #2563eb;
--color-primary-700: #1d4ed8;
```

Uso en clases: `bg-primary-600`, `text-primary-700`, etc.

## 🔧 Configuración

### Variables de Entorno

Archivo `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### Axios Instance

Configurada en `src/services/api.js`:
- Base URL desde variable de entorno
- Interceptor de request: agrega JWT automáticamente
- Interceptor de response: maneja errores 401 (auto-logout)

## 🚧 Próximas Mejoras (Opcionales)

- [ ] Panel de administración (CRUD de labs, stations, users)
- [ ] Integración de Server-Sent Events para updates en tiempo real
- [ ] Página de perfil de usuario
- [ ] Estadísticas y gráficos
- [ ] Sistema de notificaciones toast
- [ ] Escaneo de QR con cámara
- [ ] Notificaciones por email
- [ ] Tests unitarios (Vitest)
- [ ] PWA (Progressive Web App)

## 📄 Licencia

Este proyecto es parte de SmartLab - Sistema de Gestión de Laboratorios.

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

Para dudas o problemas, revisar:
- Backend: `../smartlab-backend/README.md`
- API Documentation: `../smartlab-backend/API_TESTING.md`
- Documentación completa: `../COMO_USAR.md`

---

**¡Happy Coding! 🚀**
