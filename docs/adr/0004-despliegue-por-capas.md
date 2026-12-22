# ADR 0004: Despliegue por capas desde que cada una existe

- **Estado:** aceptada
- **Fecha:** 2026-12-21

## Contexto

El plan inicial dejaba todo el despliegue para el Hito 7, después del back, la autenticación, la integración y el CI. El front del Hito 2 funciona solo con `localStorage` y no depende de la API, así que puede publicarse mucho antes. Esperar al final concentra en un único paso los problemas de build, rutas y configuración, y retrasa tener una demo pública.

## Decisión

Desplegar cada capa en cuanto existe:

- **Front (Hito 2):** se publica en Vercel desde la HU-13, justo después de la navegación de la HU-03, con despliegue automático desde `main` y vistas previas por PR.
- **Back y base de datos (Hito 3):** se publican juntos en Render y Neon en cuanto exista `/health`. No se despliega un back sin base, porque su función es guardar planes y el esquema de Prisma se define con él.
- **Hito 7:** ya no hace el primer despliegue; prepara producción y deja el README final.

## Alternativas

- **Desplegar todo al final:** menos configuración temprana, pero no hay demo pública hasta el último hito y los errores de despliegue se acumulan.
- **Back antes que la base:** obligaría a guardar los planes en memoria o en archivos y a reescribir ese código al llegar Prisma.

## Consecuencias

- Hay un enlace público desde el Hito 2 y cada HU integrada se ve en él.
- Mientras no exista el Hito 5, la versión publicada guarda los planes solo en el navegador de cada visitante.
- Conviene adelantar parte del CI (build y pruebas en cada PR) al momento del primer despliegue.
