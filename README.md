# Mesa de ayuda de servicios del campus (Tema 5)

Programación Web · Universidad de Lima · 2026-2 · Trabajo Final. El front consume su propia API REST
([Proyecto_Mesa_De_Ayuda_Grupo_2_API](https://github.com/Zahir5a/Proyecto_Mesa_De_Ayuda_Grupo_2_API)), que guarda todo en PostgreSQL.

Aplicación en React (Vite) con las historias del enunciado: cuenta y acceso, catálogo de servicios, registro y
seguimiento de tickets, cola y asignación, atención y cierre, y encuesta de satisfacción.

## Integrantes

| Integrante | Historia |
| --- | --- |
| Zahir Alessandro De la Cruz Perez | HU-1 Cuenta y acceso |
| Alessandro Morales Moreno | HU-2 Catálogo de servicios |
| Gustavo Montes | HU-3 Registro y seguimiento de tickets |
| Vivian Paredes | HU-4 Cola de atención y asignación |
| Renzo Alejandro Custodio Caceres | HU-5 Atención y cierre |
| Mariana Figueroa Zúñiga | HU-6 Encuesta de satisfacción |

## Cómo levantar el proyecto

Primero hay que levantar la API (ver su README): `npm run migrate` y `npm run dev` dejan la API en
http://localhost:3005. Luego, en este proyecto:

```bash
npm install
npm run dev
```

Abrir la dirección que indique Vite (normalmente http://localhost:5173). Para apuntar a otra API, copiar
`.env.example` como `.env` y cambiar `VITE_API_URL` (en Vercel se define como variable de entorno).

Otros comandos: `npm run lint` (revisa el código) y `npm run build` (empaqueta el proyecto).

## Estructura

```
src/
  components/
    layout/      LayoutPublico, LayoutApp, FooterPublico, BuscadorTicket y guardas de ruta (RutaProtegida, RequiereRol, RutaSoloVisitante)
    ui/          Campo, ConfirmDialog, Modal, Avatar, Etiqueta, Paginacion, IndicadorFuerza
    categorias/  TablaCategoria y FormularioCategoria (HU-2)
    ambientes/   ModalAmbiente (HU-2)
    tecnicos/    ModalInvitarTecnico (HU-2)
    tickets/     ModalReabrir (HU-3)
    cola/        Filtros, tabla, barra de lote y ventanas de asignación y prioridad (HU-4)
    atencion/    Ventanas de cambio de estado y de cierre (HU-5)
  context/    Un contexto y un Provider por recurso: Auth, Invitacion, Catalogo, Ticket, Encuesta y Toast
  hooks/      useAuth, useInvitaciones, useCatalogo, useTickets, useEncuestas, useToast, useFormulario, useCola, useAhora
  services/   api.js: cliente HTTP (fetch) hacia la API
  data/       Constantes de la interfaz: estados de ticket, menú por rol y textos públicos
  pages/      auth/, publico/, cuenta/, errores/, rol/, usuario/, tecnico/, supervisor/
  utils/      Cálculos sobre los datos recibidos: tickets, encuestas, catálogo, validaciones, formato, plazos y tiempos
```

Flujo de los datos: la pantalla llama a una acción del Provider (por ejemplo `registrar` de `useTickets`), el Provider
la envía a la API con `services/api.js` usando `async/await`, y al responder vuelve a pedir los datos y actualiza su
estado. Cada Provider carga sus datos en un `useEffect` y los guarda con `useState`; todas las pantallas que usan el hook
se redibujan solas. Mientras el catálogo, los tickets y las encuestas no terminan de llegar, el menú muestra un aviso de
carga (o de error con un botón para reintentar).

## Rutas por historia

### HU-1 · Cuenta y acceso

| Ruta | Pantalla |
| --- | --- |
| `/` y `/como-reportar` | Página de inicio e indicaciones para reportar |
| `/login` | Inicio de sesión (bloqueo de 15 min tras 5 intentos fallidos) |
| `/registro` | Registro de usuario con validación en línea |
| `/invitacion/:token` | Alta de técnico o supervisor por invitación |
| `/recuperar-contrasena` | Recuperación en tres pasos |
| `/cuenta` | Mi cuenta: datos personales y cambio de contraseña |
| `/usuario` | Inicio del usuario (las rutas de cada rol están protegidas por sesión y rol; otro rol ve el 403) |

### HU-2 · Catálogo de servicios (supervisor)

| Ruta | Pantalla |
| --- | --- |
| `/supervisor/categorias` | Categorías y subcategorías: búsqueda, filtros, paginación, exportar a CSV, desactivar con confirmación si hay tickets en curso |
| `/supervisor/categorias/nueva` y `/supervisor/categorias/:id` | Alta, edición y eliminación |
| `/supervisor/ambientes` | Sedes y ambientes con filtros, paginación y ventana de alta y edición |
| `/supervisor/tecnicos-categoria` | Matriz de técnicos por categoría e invitación de técnicos |

### HU-3 · Registro y seguimiento de tickets (usuario)

| Ruta | Pantalla |
| --- | --- |
| `/usuario/nuevo-ticket` | Registrar un ticket, con aviso si ya existe uno abierto para el mismo ambiente y categoría |
| `/usuario/tickets/:codigo/registrado` | Confirmación con el código y el plazo de atención |
| `/usuario/tickets` | Mis tickets con filtros por estado, fechas y categoría, y búsqueda por código |
| `/usuario/tickets/:codigo` | Detalle con bitácora, cancelación (si no está asignado) y reapertura (hasta 7 días tras el cierre) |

### HU-4 · Cola de atención y asignación

| Ruta | Pantalla |
| --- | --- |
| `/supervisor/cola` | Cola con filtros, orden, asignación, reasignación, cambio de prioridad con motivo, devolución y acciones en lote |
| `/supervisor/bandejas` | Carga de cada técnico, con enlace a la cola filtrada |
| `/tecnico`, `/tecnico/en-atencion`, `/tecnico/en-espera`, `/tecnico/resueltos` | Bandeja del técnico con contadores y autoasignación |

### HU-5 · Atención y cierre

| Ruta | Pantalla |
| --- | --- |
| `/tecnico/tickets/:codigo` | Bitácora con comentarios públicos y notas internas, cambio de estado y cierre con la solución |
| `/tecnico/tickets/:codigo/historial` | Historial de cambios con el tiempo en cada etapa |
| `/tecnico/historial` | Tickets que el técnico ya cerró |
| `/supervisor/cola/:codigo` | Vista consolidada del ticket para el supervisor (solo lectura) |

### HU-6 · Encuesta de satisfacción

| Ruta | Pantalla |
| --- | --- |
| `/usuario/encuesta-pendiente` y `/usuario/encuesta/:codigo` | Responder o editar la encuesta (una por ticket cerrado, editable 7 días) |
| `/usuario/encuestas` | Mis encuestas |
| `/supervisor/satisfaccion` | Promedios por técnico y categoría con filtro de periodo, y comentarios recibidos |

## Datos de prueba

Los datos de prueba los carga `npm run migrate` en la API. Todas las cuentas usan la contraseña `Ulima2026`:

- Usuario: `camila.quispe@aloe.ulima.edu.pe`
- Técnico: `jparedes@ulima.edu.pe`
- Supervisor: `lmendoza@ulima.edu.pe`

Invitaciones de prueba: `/invitacion/inv-garce-2026` (técnico), `/invitacion/inv-supervisor-2026` (supervisor) e
`/invitacion/inv-vencida-2026` (vencida). El supervisor puede crear invitaciones nuevas desde "Técnicos por categoría".

Las fechas de los tickets de ejemplo se calculan respecto al momento en que se corre `npm run migrate`, para que los
plazos de atención, reapertura y encuesta sigan vigentes.

## Diseño

Las pantallas siguen el PDF de mockups del enunciado. Medidas que se respetan:

- Letra IBM Plex Sans: 15 px en el cuerpo, 14 px en datos secundarios, 13 px en etiquetas y 12 px en cabeceras de tabla. Títulos de 28 px.
- Menú lateral de 260 px y contenido de hasta 1600 px; la cola y la bandeja usan todo el ancho.
- Tablas con filas de 45 px y columnas con los anchos del mockup en pantallas anchas.
- Etiquetas de 23 px de alto con los colores del mockup (prioridad, estado y cuenta).
- Colores como variables en `src/index.css` (`--primary`, `--accent`, `--danger`, etc.), sin sombras salvo en las ventanas.

En pantallas angostas (hasta 390 px) el menú pasa arriba y las tablas se desplazan hacia los lados.

## Persistencia

Todos los datos (usuarios, invitaciones, catálogo, tickets, bitácora, historial y encuestas) viven en PostgreSQL y se
leen y escriben solo a través de la API. El navegador guarda únicamente la sesión iniciada (`mda.usuario`), en
`localStorage` si se marcó "Recordarme en este equipo" o en `sessionStorage` si no.

- Las contraseñas se guardan cifradas en el servidor y nunca llegan al front.
- Para reiniciar los datos de prueba, correr `npm run migrate` en la API.

## Cómo sumar una historia

1. Crear los endpoints en la API (modelo, repositorio, servicio, controlador y ruta).
2. Exponer las acciones en el Provider del recurso (o crear un contexto, Provider y hook nuevos).
3. Crear las pantallas en `src/pages/<carpeta>/` usando el hook.
4. Registrar la ruta en `src/App.jsx`, dentro del bloque de su rol.
5. Agregar la opción al menú en `src/data/navegacion.js` (`MENU_POR_ROL`).

## Trabajo en equipo

Una rama por cambio (`feature/...`) y los cambios entran a `main` mediante *pull request*. Los mensajes de commit
describen qué se hizo.
