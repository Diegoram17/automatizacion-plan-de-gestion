# ADR 0002: Plan como documento JSON con versión

- **Estado:** aceptada
- **Fecha:** 2026-12-13

## Contexto

Un plan contiene factores, estrategias, objetivos, indicadores e iniciativas relacionados entre sí. La aplicación siempre lo carga y lo guarda completo. Dos pestañas o dispositivos podrían guardar el mismo plan y pisarse los cambios.

## Decisión

Guardar cada plan como un documento JSON en `Plan.data`, junto a un entero `version`. El cliente envía la versión que cargó; la API solo actualiza si coincide y la incrementa en la misma operación. Si no coincide, responde `409 Conflict`.

## Alternativas

- **Una tabla por entidad:** da integridad referencial y facilita reportes, pero exige más endpoints y sincronización para un documento que se usa entero.
- **Que gane el último guardado:** es más simple, pero pierde cambios sin avisar.

## Consecuencias

- El modelo es simple y el guardado es atómico.
- La base no valida las referencias internas: debe hacerlo el servicio de Nest.
- Los reportes entre planes serán más costosos. Si hacen falta, se evaluará normalizar en un nuevo ADR.
- Los cambios de estructura en `PlanData` requerirán migrar los documentos existentes.
