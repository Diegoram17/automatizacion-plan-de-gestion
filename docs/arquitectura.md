# Arquitectura

Diseño previsto. Se actualiza a medida que avanzan los hitos.

## Despliegue

```mermaid
flowchart LR
  N[Navegador] -->|descarga la app| V[Vercel<br/>Angular estático]
  N -->|HTTPS + JWT| R[Render<br/>NestJS + Prisma]
  R -->|TLS| D[(Neon<br/>Postgres)]
```

El navegador nunca se conecta a la base: solo la API tiene `DATABASE_URL`. Los permisos se validan en la API; los guards de Angular solo mejoran la experiencia de usuario.

## Capas

```mermaid
flowchart TB
  subgraph Front
    F[features: un componente por paso] --> S[core: servicios con signals]
    F --> C[shared: componentes reutilizables]
    C --> X[core/export: generador de Excel]
    S --> I[core: interceptor JWT]
  end
  subgraph API
    G[Guards + ValidationPipe] --> K[Controllers] --> Q[Services] --> P[PrismaService]
  end
  I --> G
  P --> B[(Postgres)]
```

## Datos

```mermaid
erDiagram
  User ||--o{ Plan : "es dueño de"
  User {
    int id PK
    string email UK
    string passwordHash
    string name
    datetime createdAt
  }
  Plan {
    int id PK
    int ownerId FK
    string name
    string period
    json data
    int version
    datetime createdAt
    datetime updatedAt
  }
  StrategicObjective {
    string code PK
    string description
    string perspective
  }
  ResponsibleUnit {
    int id PK
    string name UK
  }
```

## Documento `PlanData`

Es el contenido de `Plan.data`. La base no protege estas referencias: las valida el servicio de Nest.

```mermaid
flowchart LR
  I[initiatives] -->|indicatorId| N[indicators]
  N -->|strategyId| E[strategies]
  E -->|factorIds| F[factors]
  E -->|objectiveCode| O[StrategicObjective]
  B[objectives] -->|objectiveCode| O
```

## Guardado con control de versión

```mermaid
sequenceDiagram
  participant F as Front
  participant A as API
  participant D as Postgres
  F->>A: PUT /plans/:id { data, version: 3 }
  A->>D: UPDATE si version = 3
  alt La versión coincide
    D-->>A: 1 fila, version = 4
    A-->>F: 200 { version: 4 }
  else Otro guardado se adelantó
    D-->>A: 0 filas
    A-->>F: 409 Conflict
    F->>F: avisa y recarga el plan
  end
```

## CI/CD

```mermaid
flowchart LR
  P[Push o PR] --> A[GitHub Actions<br/>lint, pruebas y build]
  A -->|CI en verde| M[merge a main]
  M --> V[Vercel: front]
  M --> R[Render: prisma migrate deploy + API]
```
