# Automatización de plan de gestión

Aplicación web que guía un taller de planificación estratégica, desde el análisis FODA hasta el cuadro de mando integral con exportación a Excel.

Sirve a cualquier unidad que deba alinear su plan con los objetivos de una organización mayor: el local de una franquicia, una sucursal, un área o una facultad. El ejemplo incluido es un local de una franquicia de pollerías inventada; todos los datos del repositorio son ficticios.

**Demo:** https://automatizacion-plan-de-gestion.vercel.app

> **Estado:** en desarrollo. El hito 2 está terminado: ya funcionan la página de inicio y los 6 pasos del taller, con edición de textos, elementos propios, guardado del avance en el navegador y descarga del plan en Excel.

## Cómo funciona

El taller avanza en 6 pasos. Cada paso se arma con lo elegido en el anterior y no deja avanzar si falta algo obligatorio.

1. **Análisis FODA:** elegir fortalezas, debilidades, oportunidades y amenazas.
2. **Cruce y estrategias:** elegir estrategias que resultan del cruce de factores (FO, FA, DO y DA).
3. **Objetivos:** elegir la redacción de un objetivo de la unidad por cada objetivo de la organización al que contribuyen las estrategias.
4. **Indicadores y metas:** definir 1 o 2 indicadores por estrategia, con línea base, metas por año y responsable.
5. **Iniciativas:** definir al menos una iniciativa por indicador, con responsable y años de ejecución.
6. **Cuadro de mando integral:** ver el plan consolidado por perspectiva y descargarlo en Excel.

## Avance

| Hito | Contenido | Estado |
|---|---|---|
| 0 | Repositorio y documentación base | Terminado |
| 1 | Modelos de datos y datos de ejemplo | Terminado |
| 2 | Front Angular con guardado en el navegador | Terminado |
| 3 | API y base de datos | Pendiente |
| 4 | Autenticación | Pendiente |
| 5 | Conexión entre front y API | Pendiente |
| 6 | Pruebas de punta a punta e integración continua | Pendiente |
| 7 | Entorno de producción y presentación | Pendiente |

El detalle de cada hito está en los [milestones](https://github.com/Diegoram17/automatizacion-plan-de-gestion/milestones).

**Siguiente versión (V2):** un asistente acotado al taller que, a partir de datos generales de la unidad, proponga factores, estrategias, objetivos, indicadores e iniciativas.

## Stack

| Capa | Tecnología | Despliegue |
|---|---|---|
| Front | Angular 22 y TypeScript 6 | Vercel |
| API | NestJS y Prisma | Render |
| Base de datos | PostgreSQL | Neon |
| Pruebas | Vitest (front), Jest (API) y Playwright (E2E) | GitHub Actions |

Cada capa se publica en cuanto existe ([ADR 0004](docs/adr/0004-despliegue-por-capas.md)): hoy el front ya está en Vercel y cada cambio integrado en `main` se publica solo.

## Estructura

```
automatizacion-plan-de-gestion/
├── frontend/                 # Aplicación Angular
│   ├── public/seed/          # Datos de ejemplo: catálogo y plantilla del plan
│   └── src/app/
│       ├── core/             # Modelos, servicios, guardado, reglas de navegación y Excel
│       ├── shared/           # Componentes reutilizables (stepper, diálogo)
│       └── pages/            # Página de inicio, marco del taller y un componente por paso
└── docs/                     # Arquitectura y decisiones (ADR)
```

## Cómo correr en local

Requisitos: Node.js 24 LTS.

```bash
cd frontend
npm install
npm start       # http://localhost:4200
npm test        # pruebas unitarias
npm run build   # versión de producción en dist/
```

## Documentación

- [Arquitectura](docs/arquitectura.md): diagramas de despliegue, capas, datos y CI/CD.
- Decisiones de arquitectura (ADR):
  - [0001: Stack tecnológico](docs/adr/0001-stack-tecnologico.md)
  - [0002: Plan como documento JSON con versión](docs/adr/0002-plan-como-json-con-version.md)
  - [0003: JWT en localStorage](docs/adr/0003-jwt-en-localstorage.md)
  - [0004: Despliegue por capas](docs/adr/0004-despliegue-por-capas.md)

## Forma de trabajo

1. Cada historia de usuario (HU) es un issue con criterios de aceptación, agrupado en un milestone por hito.
2. Las HU de un hito se detallan al empezarlo, con lo aprendido en los anteriores.
3. Cada HU se desarrolla en una rama `feature/<issue>-<descripcion>`.
4. Los commits van en español, con prefijo: `feat`, `fix`, `docs`, `test`, `refactor` o `chore`.
5. El pull request cierra su HU con `Closes #<issue>` y genera una vista previa en Vercel para revisarla antes de integrar.
