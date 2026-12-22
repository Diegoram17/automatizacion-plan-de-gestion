# Automatización de plan de gestión

Aplicación web que guía un taller de planificación estratégica en 6 pasos: análisis FODA, cruce y estrategias, objetivos, indicadores y metas, iniciativas, y cuadro de mando integral con exportación a Excel.

Sirve a cualquier unidad que deba alinear su plan con los objetivos de una organización mayor: el local de una franquicia, una sucursal, un área o una facultad. El ejemplo incluido es un local de una franquicia de pollerías inventada; todos los datos del repositorio son ficticios.

> **Estado:** en desarrollo (hito 2). Ya funciona la navegación por los 6 pasos; el contenido de cada paso se agrega en las próximas historias.

**Demo:** https://automatizacion-plan-de-gestion.vercel.app

## Stack previsto

| Capa | Tecnología | Despliegue |
|---|---|---|
| Front | Angular | Vercel |
| API | NestJS + Prisma | Render |
| Base de datos | PostgreSQL | Neon |
| Pruebas | Jest y Playwright | GitHub Actions |

## Documentación

- [Arquitectura](docs/arquitectura.md): diagramas de despliegue, capas, datos y CI/CD.
- Decisiones de arquitectura (ADR):
  - [0001: Stack tecnológico](docs/adr/0001-stack-tecnologico.md)
  - [0002: Plan como documento JSON con versión](docs/adr/0002-plan-como-json-con-version.md)
  - [0003: JWT en localStorage](docs/adr/0003-jwt-en-localstorage.md)
  - [0004: Despliegue por capas](docs/adr/0004-despliegue-por-capas.md)

## Cómo correr en local

Requisitos: Node.js 24 LTS.

```bash
cd frontend
npm install
npm start
```

La aplicación queda disponible en `http://localhost:4200`.

## Forma de trabajo

El avance se organiza en hitos (milestones de GitHub), del contrato de datos al despliegue.


1. Cada historia de usuario (HU) es un issue, agrupado en un milestone por hito.
2. Cada HU se desarrolla en una rama `feature/<issue>-<descripcion>`.
3. Los commits van en español, con prefijo: `feat`, `fix`, `docs`, `test`, `refactor` o `chore`.
4. El pull request cierra su HU con `Closes #<issue>`.
