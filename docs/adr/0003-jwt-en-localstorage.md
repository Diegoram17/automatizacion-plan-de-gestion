# ADR 0003: JWT en localStorage

- **Estado:** aceptada
- **Fecha:** 2026-12-13

## Contexto

El front (Vercel) y la API (Render) están en dominios distintos. Una cookie `httpOnly` entre sitios necesita `SameSite=None`, protección CSRF y puede ser bloqueada por los navegadores que restringen cookies de terceros.

## Decisión

Guardar el JWT en `localStorage` y enviarlo en `Authorization: Bearer <token>` mediante un interceptor de Angular.

## Consecuencias

- La implementación es simple y no depende de cookies entre sitios.
- Como el navegador no adjunta el token automáticamente, se evita el CSRF clásico.
- **Riesgo aceptado:** un ataque XSS podría leer el token. Se reduce con una expiración corta, el escape por defecto de Angular y sin insertar HTML sin sanitizar.
- Cerrar sesión borra el token del navegador, pero no lo invalida en el servidor antes de que expire.
- Si se usa un dominio propio común para front y API, conviene reevaluar las cookies `httpOnly`.
