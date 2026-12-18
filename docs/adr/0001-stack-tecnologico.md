# ADR 0001: Stack tecnológico

- **Estado:** aceptada
- **Fecha:** 2026-12-13

## Contexto

La herramienta parte de una página HTML que funciona sin conexión y guarda todo en el navegador. Se necesita una aplicación pública con usuarios, persistencia y despliegue continuo, mantenible por una sola persona y con costo mínimo.

## Decisión

- **Front:** Angular con componentes standalone y signals, sin librerías de UI.
- **API:** NestJS con Prisma.
- **Base de datos:** PostgreSQL en Neon.
- **Despliegue:** Vercel (front) y Render (API).

## Consecuencias

- TypeScript en ambos lados permite compartir el contrato de datos.
- Angular y NestJS tienen una organización parecida (módulos, inyección de dependencias), lo que facilita alternar entre ambos.
- El CSS existente se migra, en lugar de adoptar una librería.
- El plan gratuito de Render suspende la API por inactividad: el front debe mostrar un estado de carga en la primera petición.
- Front y API quedan en dominios distintos, lo que obliga a configurar CORS e influye en el [ADR 0003](0003-jwt-en-localstorage.md).
