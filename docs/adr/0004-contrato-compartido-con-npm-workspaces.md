# ADR 0004: Contrato compartido con npm workspaces

- **Estado:** aceptada
- **Fecha:** 2026-12-17

## Contexto

El front y el back intercambian el documento `PlanData` y el catálogo. Si cada uno define sus propias interfaces, un cambio en un lado puede romper el otro sin que el compilador lo detecte.

## Decisión

Usar **npm workspaces**. La raíz del repositorio declara los paquetes y `shared/` se publica dentro del repositorio como `@plan/shared`. El front y el back lo importan como cualquier dependencia:

```ts
import type { PlanData } from '@plan/shared';
```

El paquete contiene **solo tipos** y apunta directo a su código fuente, sin paso de compilación. `verbatimModuleSyntax` obliga a importarlo con `import type`, de modo que no llega nada al código que se ejecuta.

TypeScript se instala una sola vez en la raíz, en la versión que admite Angular, para que todos los paquetes compilen con la misma.

## Alternativas

- **Copiar las interfaces en cada proyecto:** es lo más simple, pero las copias se desincronizan.
- **Alias de rutas en `tsconfig`:** funciona en el editor, pero cada herramienta de build (Angular, Nest, Jest) necesita configurarlo por separado.
- **Nx o Turborepo:** resuelven esto y más, pero agregan una herramienta que el proyecto no necesita.

## Consecuencias

- Un cambio en el contrato genera errores de compilación en el front y el back a la vez.
- `npm install` se ejecuta una vez, en la raíz.
- Si `shared/` llega a necesitar código ejecutable (por ejemplo, validaciones comunes), habrá que agregarle un paso de compilación.
