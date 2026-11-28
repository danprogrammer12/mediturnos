# MediTurnos — Plataforma Web de Consulta Médica (API REST)

**Actividad Universitaria:** Formativa No. 2 — Backend en un servidor y pruebas del proyecto (continúa la Formativa No. 1: API REST de consulta)
**Arquitectura:** Cliente-Servidor desacoplado (Backend Node.js/Express + Frontend Vanilla JS con `fetch()`)

**Repositorio:** https://github.com/danprogrammer12/mediturnos  
**Aplicación desplegada:** https://mediturnos-six.vercel.app
**API:** https://mediturnos-six.vercel.app/api/health

---

## Formativa No. 2: despliegue y pruebas

Requisito: *«Tener el localhost en un servidor para montar el backend. Pruebas del proyecto»*.

| Requisito | Cómo se cumple |
| :--- | :--- |
| Localhost | `npm install` y `npm start` → `http://localhost:3000` |
| Backend en un servidor | Vercel: `api/index.js` publica la app Express y `frontend/` se sirve como sitio estático (`vercel.json`) |
| Pruebas del proyecto | Resultados de la tabla siguiente (28/11/2026) |

| Prueba | Resultado |
| :--- | :--- |
| `npm test` en modo LOCAL | 20/20 |
| `GET /api/health` desplegado | 200, `ONLINE` |
| `npm test` en modo REMOTO | 20/20 |
| Newman contra el despliegue | 19 peticiones, 95 aserciones, 0 fallos |
| `/`, `/js/api.js`, `/css/estilos.css` | 200 |
| `/api/especialidades/999` y `/api/noexiste` | 404 |
| `/api/citas?fecha=20-11-2026` y `/api/medicos/abc` | 400 |

La salida de los comandos está en `evidencias/pruebas_despliegue.txt` (los cuerpos HTML, JS y CSS aparecen recortados).

### Cambios respecto a la Formativa No. 1

- Nuevos: `package.json` en la raíz, `api/index.js`, `vercel.json` y `postman/MediTurnos_Vercel.postman_environment.json`.
- `backend/test-api.js` acepta la variable `API_URL` para probar un despliegue.
- `frontend/js/api.js` usa `/api` en el servidor y `localhost:3000` con Live Server.
- La colección de Postman ahora incluye 5 aserciones por petición.

### Repetir las pruebas

```powershell
npm install
npm test

$env:API_URL="https://mediturnos-six.vercel.app/api"; npm.cmd test
npx newman run postman/MediTurnos_API.postman_collection.json -e postman/MediTurnos_Vercel.postman_environment.json
Remove-Item Env:API_URL
```

### Volver a desplegar

```bash
npx vercel@latest login
npx vercel@latest --prod
```

---

## 1. Descripción del Proyecto

**MediTurnos** es una aplicación web académica diseñada para consultar información de una institución médica mediante una **API REST** estructurada. Permite explorar especialidades médicas, directorio de profesionales de la salud, disponibilidad de horarios, citas programadas y registros demostrativos de atención médica.

> **Nota importante de alcance y ética de datos:**  
> Todos los datos incluidos en este sistema son **100% ficticios** y se emplean exclusivamente con fines académicos. El backend utiliza **archivos JSON locales** como fuente de datos simulada; **no se implementó una base de datos real** ni se manejan historias clínicas reales.

---

## 2. Objetivo Académico

Demostrar de manera práctica:

1. El diseño y construcción de una **API REST de consulta** utilizando `Node.js` y `Express.js`.
2. La separación de responsabilidades en capas (`routes`, `controllers`, `services`, `middleware`, `data`).
3. El manejo adecuado de **códigos de estado HTTP** (`200 OK`, `400 Bad Request`, `404 Not Found`, `500 Internal Server Error`) y respuestas JSON estandarizadas.
4. El consumo real de los endpoints desde un **frontend independiente** mediante `fetch()`, sin datos incrustados de forma estática en las vistas.
5. La implementación de búsquedas y filtros mediante **Query Parameters** (`?especialidad=`, `?nombre=`, `?disponible=`, `?estado=`, `?medicoId=`, `?fecha=`, `?pacienteId=`).

---

## 3. Tecnologías Utilizadas

| Capa | Tecnologías |
| :--- | :--- |
| **Backend** | Node.js, Express.js (`^4.21.1`), CORS (`^2.8.5`), JavaScript CommonJS |
| **Datos Simulados** | Archivos JSON locales (`especialidades.json`, `medicos.json`, `citas.json`, `disponibilidad.json`, `consultas.json`) |
| **Frontend** | HTML5 Semántico, CSS3 Responsive (Variables CSS, Grid, Flexbox), JavaScript Vanilla (ES6+), Fetch API |
| **Pruebas** | Colección Postman v2.1 (`postman/MediTurnos_API.postman_collection.json`), Script automatizado (`backend/test-api.js`) |

---

## 4. Arquitectura y Estructura del Proyecto

El sistema sigue una arquitectura por capas en el backend y una separación modular en el frontend:

```text
mediturnos/
│
├── api/
│   └── index.js                      # Entrada de la función en Vercel
├── evidencias/
│   └── pruebas_despliegue.txt        # Salida de las pruebas
├── package.json                      # Dependencias y npm test
├── vercel.json                       # Configuración del despliegue
│
├── backend/
│   ├── data/
│   │   ├── especialidades.json       # 6 especialidades médicas
│   │   ├── medicos.json              # 12 profesionales de la salud
│   │   ├── citas.json                # 16 citas programadas
│   │   ├── disponibilidad.json       # 24 bloques horarios disponibles
│   │   └── consultas.json            # 12 registros de consultas ficticias
│   │
│   ├── routes/
│   │   ├── especialidades.routes.js
│   │   ├── medicos.routes.js
│   │   ├── citas.routes.js
│   │   ├── disponibilidad.routes.js
│   │   └── consultas.routes.js
│   │
│   ├── controllers/
│   │   ├── especialidades.controller.js
│   │   ├── medicos.controller.js
│   │   ├── citas.controller.js
│   │   ├── disponibilidad.controller.js
│   │   └── consultas.controller.js
│   │
│   ├── services/
│   │   └── consulta.service.js       # Lectura JSON, cruce relacional, filtros y validaciones
│   │
│   ├── middleware/
│   │   └── error.middleware.js       # Manejo centralizado de errores 400, 404 y 500
│   │
│   ├── app.js                        # Configuración de Express, CORS y rutas
│   ├── server.js                     # Punto de entrada del servidor HTTP
│   ├── test-api.js                   # Batería automatizada de 20 pruebas (local o remota)
│   └── package.json
│
├── frontend/
│   ├── index.html                    # Interfaz principal de MediTurnos
│   ├── css/
│   │   └── estilos.css               # Identidad visual verde azulado y diseño responsive
│   ├── js/
│   │   ├── api.js                    # Cliente HTTP centralizado con fetch()
│   │   ├── componentes.js            # Renderizado dinámico de tarjetas, tablas y detalles
│   │   └── app.js                    # Controlador de vistas, filtros y eventos del DOM
│   └── assets/
│       └── logo.svg                  # Logotipo institucional MediTurnos
│
├── postman/
│   ├── MediTurnos_API.postman_collection.json
│   └── MediTurnos_Vercel.postman_environment.json
│
├── README.md
└── .gitignore
```

---

## 5. Instalación y Ejecución

### 5.1. Requisitos Previos
- Tener instalado **Node.js** (versión 18 o superior recomendada).

### 5.2. Instalación y Ejecución del Backend

1. Abrir una terminal en la raíz del proyecto (`mediturnos/`).
2. Instalar las dependencias (`express` y `cors`):
   ```bash
   npm install
   ```
   *(En Windows PowerShell con restricción de scripts, puede ejecutar `npm.cmd install`).*
3. Iniciar el servidor en el puerto `3000` (configurable mediante la variable de entorno `PORT`):
   ```bash
   npm start
   ```
4. Verificar en consola que el servidor esté activo en:
   - **API Base:** `http://localhost:3000/api`
   - **Health Check:** `http://localhost:3000/api/health`

### 5.3. Ejecución del Frontend

El frontend puede ejecutarse de **dos maneras**:

- **Opción A (Servidor estático independiente / Live Server):**  
  Abrir la carpeta `frontend/` con la extensión **Live Server** de VS Code (por ejemplo en `http://127.0.0.1:5500/frontend/index.html`) o con `npx serve frontend`. Gracias a que el backend tiene `CORS` habilitado y `frontend/js/api.js` apunta a `http://localhost:3000/api`, el consumo funciona de forma cruzada sin bloqueos.
- **Opción B (Servido directamente desde Express):**  
  Con el backend en ejecución, abrir en el navegador `http://localhost:3000`.

---

## 6. Especificación de Endpoints y Parámetros de Consulta

### 6.1. Estado del Servidor (Health Check)
- `GET /api/health` — Devuelve el estado operativo del servidor, versión y tiempo de actividad.

### 6.2. Especialidades
- `GET /api/especialidades` — Lista las 6 especialidades con la cantidad de médicos asociados.
- `GET /api/especialidades/:id` — Devuelve el detalle de una especialidad y sus profesionales adscritos.

### 6.3. Médicos
- `GET /api/medicos` — Devuelve los 12 profesionales de la salud.
  - **Parámetros opcionales (Query Params):**
    - `especialidad`: Filtra por slug o nombre (ej. `GET /api/medicos?especialidad=cardiologia`).
    - `nombre`: Búsqueda parcial insensible a mayúsculas/tildes (ej. `GET /api/medicos?nombre=andres`).
    - `disponible`: Filtra por estado booleano `true` o `false` (ej. `GET /api/medicos?disponible=true`).
- `GET /api/medicos/:id` — Devuelve la ficha completa de un profesional, su especialidad y sus horarios disponibles.

### 6.4. Citas
- `GET /api/citas` — Devuelve las 16 citas registradas.
  - **Parámetros opcionales (Query Params):**
    - `estado`: `pendiente`, `confirmada`, `completada` o `cancelada` (ej. `GET /api/citas?estado=pendiente`).
    - `medicoId`: ID numérico del profesional (ej. `GET /api/citas?medicoId=3`).
    - `fecha`: Fecha en formato `YYYY-MM-DD` (ej. `GET /api/citas?fecha=2026-11-20`).
- `GET /api/citas/:id` — Devuelve el detalle de una cita específica.

### 6.5. Disponibilidad
- `GET /api/disponibilidad` — Devuelve los 24 bloques horarios disponibles.
  - **Parámetros opcionales (Query Params):**
    - `medicoId`: ID numérico del médico (ej. `2`).
    - `fecha`: Fecha en formato `YYYY-MM-DD` (ej. `2026-11-20`).
    - `especialidad`: Slug o ID de especialidad (ej. `cardiologia`).
  - **Ejemplo combinado:** `GET /api/disponibilidad?medicoId=2&fecha=2026-11-20`

### 6.6. Consultas Médicas (Demostración)
- `GET /api/consultas` — Devuelve los 12 registros ficticios de atención médica.
  - **Parámetros opcionales (Query Params):**
    - `medicoId`: ID numérico del médico.
    - `pacienteId`: ID numérico del paciente de demostración (`101` a `110`).
    - `fecha`: Fecha en formato `YYYY-MM-DD`.
- `GET /api/consultas/:id` — Devuelve el detalle de un registro de consulta ficticia.

---

## 7. Ejemplos de Respuestas JSON

### Respuesta Exitosa (`200 OK`) — `GET /api/especialidades/1`
```json
{
  "success": true,
  "message": "Detalle de especialidad consultado correctamente",
  "data": {
    "id": 1,
    "codigo": "ESP-01",
    "slug": "cardiologia",
    "nombre": "Cardiología",
    "descripcion": "Valoración preventiva del sistema cardiovascular, control de presión arterial y chequeos de riesgo coronario.",
    "icono": "heart-pulse",
    "ubicacion": "Torre A - Piso 3",
    "cantidadMedicos": 2,
    "medicosDisponibles": 2,
    "medicos": [
      {
        "id": 1,
        "codigo": "MED-101",
        "nombre": "Dr. Andrés Felipe Mendoza",
        "especialidadId": 1,
        "especialidad": "Cardiología",
        "especialidadSlug": "cardiologia",
        "registroProfesional": "RM-45821-DEMO",
        "experiencia": "14 años",
        "aniosExperiencia": 14,
        "consultorio": "Consultorio 301 - Torre A",
        "correo": "a.mendoza@mediturnos.edu.co",
        "telefono": "+57 (605) 310-4001",
        "disponible": true,
        "horariosResumen": "Lunes a Viernes • 08:00 - 12:00",
        "formacion": "Especialista en Cardiología Clínica - Universidad Nacional (Ficticio)",
        "biografia": "Profesional enfocado en la prevención cardiovascular, educación en hábitos saludables y chequeos diagnósticos no invasivos.",
        "iniciales": "AM"
      },
      {
        "id": 2,
        "codigo": "MED-102",
        "nombre": "Dra. Laura Sofía Salcedo",
        "especialidadId": 1,
        "especialidad": "Cardiología",
        "especialidadSlug": "cardiologia",
        "registroProfesional": "RM-49102-DEMO",
        "experiencia": "9 años",
        "aniosExperiencia": 9,
        "consultorio": "Consultorio 304 - Torre A",
        "correo": "l.salcedo@mediturnos.edu.co",
        "telefono": "+57 (605) 310-4002",
        "disponible": true,
        "horariosResumen": "Lunes a Viernes • 14:00 - 18:00",
        "formacion": "Especialista en Rehabilitación Cardíaca - Instituto Médico del Caribe (Ficticio)",
        "biografia": "Dedicada al seguimiento preventivo de pacientes adultos y programas de acondicionamiento cardiovascular supervisado.",
        "iniciales": "LS"
      }
    ]
  }
}
```

### Respuesta de Recurso Inexistente (`404 Not Found`) — `GET /api/especialidades/999`
```json
{
  "success": false,
  "message": "No se encontró la especialidad con ID 999",
  "error": "NOT_FOUND"
}
```

### Respuesta de Parámetro Inválido (`400 Bad Request`) — `GET /api/citas?fecha=20-11-2026`
```json
{
  "success": false,
  "message": "El formato de fecha '20-11-2026' es inválido. Utilice el formato YYYY-MM-DD (ejemplo: 2026-11-20).",
  "error": "BAD_REQUEST"
}
```

---

## 8. Pruebas de la API (Postman y Script Automatizado)

### 8.1. Importar en Postman o Thunder Client
Importe el archivo `postman/MediTurnos_API.postman_collection.json`, el cual incluye **19 peticiones** con 95 aserciones.

### 8.2. Ejecutar el Script Automatizado de Pruebas
Desde la raíz del proyecto, ejecute:
```bash
npm test
```
Verifica 20 casos. Sin `API_URL` levanta una instancia local; con `API_URL` prueba el servidor indicado.

---

## 9. Limitaciones del Sistema

1. **Fuente de datos estática en archivos JSON:** El proyecto utiliza archivos `.json` locales en `backend/data/` para simular la persistencia. No utiliza motores de bases de datos relacionales ni NoSQL.
2. **Enfoque exclusivo en operaciones de consulta (`GET`):** De acuerdo con los lineamientos de la Formativa No. 1, la API está diseñada para consulta y filtrado de información médica, sin operaciones de mutación (`POST`, `PUT`, `DELETE`), pasarelas de pago ni autenticación de usuarios.
3. **Datos simulados:** Ningún nombre, registro profesional o resumen corresponde a personas o pacientes reales.
