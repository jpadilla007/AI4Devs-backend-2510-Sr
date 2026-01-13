---
name: Endpoints Kanban Candidatos
overview: "Implementar dos endpoints para gestionar candidatos en un kanban: GET /positions/:id/candidates (obtener candidatos de una posición con puntuación media) y PUT /candidates/:id/stage (actualizar etapa del proceso de entrevista)."
todos:
  - id: create-position-service
    content: Crear servicio positionService.ts con función getCandidatesByPosition que obtiene aplicaciones, calcula promedio de scores y formatea respuesta
    status: completed
  - id: create-position-controller
    content: Crear controlador positionController.ts con función getCandidatesByPosition que valida parámetros y maneja errores
    status: completed
    dependencies:
      - create-position-service
  - id: create-position-routes
    content: Crear archivo positionRoutes.ts con ruta GET /:id/candidates y registrar en index.ts
    status: completed
    dependencies:
      - create-position-controller
  - id: extend-candidate-service
    content: Agregar función updateCandidateStage en candidateService.ts que actualiza currentInterviewStep de una aplicación
    status: completed
  - id: extend-candidate-controller
    content: Agregar función updateCandidateStage en candidateController.ts que valida body y maneja errores
    status: completed
    dependencies:
      - extend-candidate-service
  - id: extend-candidate-routes
    content: Agregar ruta PUT /:id/stage en candidateRoutes.ts
    status: completed
    dependencies:
      - extend-candidate-controller
---

# Implementación de Endpoints para Kanban de Candidatos

## Objetivo

Crear dos endpoints que permitan gestionar candidatos en una interfaz tipo kanban:

1. **GET /positions/:id/candidates** - Obtener todos los candidatos en proceso para una posición
2. **PUT /candidates/:id/stage** - Actualizar la etapa del proceso de entrevista de un candidato

## Análisis del Esquema

Según el esquema de Prisma:

- `Application` relaciona `Position` y `Candidate` mediante `positionId` y `candidateId`
- `Application.currentInterviewStep` almacena la fase actual del proceso
- `Interview.score` contiene las puntuaciones de las entrevistas
- `Interview.applicationId` relaciona cada entrevista con una aplicación

## Estructura de Implementación

### 1. GET /positions/:id/candidates

**Archivos a crear/modificar:**

- `backend/src/application/services/positionService.ts` (nuevo) - Lógica de negocio
- `backend/src/presentation/controllers/positionController.ts` (nuevo) - Controlador
- `backend/src/routes/positionRoutes.ts` (nuevo) - Rutas
- `backend/src/index.ts` - Registrar rutas

**Consulta SQL con Prisma:**

```typescript
// Obtener aplicaciones con candidatos e interviews
const applications = await prisma.application.findMany({
  where: { positionId: parseInt(id) },
  include: {
    candidate: {
      select: { firstName: true, lastName: true }
    },
    interviews: {
      select: { score: true }
    },
    interviewStep: {
      select: { name: true }
    }
  }
});

// Calcular promedio de scores por aplicación
// Filtrar scores no nulos y calcular promedio
```

**Respuesta esperada:**

```json
[
  {
    "fullName": "Juan Pérez",
    "current_interview_step": "Entrevista técnica",
    "averageScore": 8.5
  }
]
```

### 2. PUT /candidates/:id/stage

**Archivos a crear/modificar:**

- `backend/src/application/services/candidateService.ts` - Agregar función `updateCandidateStage`
- `backend/src/presentation/controllers/candidateController.ts` - Agregar controlador
- `backend/src/routes/candidateRoutes.ts` - Agregar ruta PUT
- Validación del body (positionId y nuevo currentInterviewStep)

**Consulta SQL con Prisma:**

```typescript
// Actualizar currentInterviewStep de la aplicación
await prisma.application.updateMany({
  where: {
    candidateId: parseInt(candidateId),
    positionId: parseInt(positionId)
  },
  data: {
    currentInterviewStep: parseInt(newStageId)
  }
});
```

**Body esperado:**

```json
{
  "positionId": 1,
  "currentInterviewStep": 2
}
```

## Detalles de Implementación

### Servicios

**positionService.ts:**

- Función `getCandidatesByPosition(positionId: number)` que:
  - Obtiene todas las aplicaciones para la posición
  - Incluye datos del candidato (firstName, lastName)
  - Incluye todas las interviews con sus scores
  - Calcula el promedio de scores (filtrando valores null)
  - Retorna null si no hay aplicaciones

**candidateService.ts:**

- Función `updateCandidateStage(candidateId: number, positionId: number, newStageId: number)` que:
  - Verifica que la aplicación exista
  - Actualiza el currentInterviewStep
  - Retorna la aplicación actualizada

### Controladores

**positionController.ts:**

- `getCandidatesByPosition` - Maneja GET /positions/:id/candidates
  - Valida que el ID sea numérico
  - Retorna 404 si la posición no existe o no tiene candidatos
  - Retorna 200 con array de candidatos

**candidateController.ts:**

- `updateCandidateStage` - Maneja PUT /candidates/:id/stage
  - Valida parámetros (candidateId, positionId, currentInterviewStep)
  - Retorna 404 si la aplicación no existe
  - Retorna 200 con la aplicación actualizada

### Rutas

**positionRoutes.ts:**

- `GET /:id/candidates` → `getCandidatesByPosition`

**candidateRoutes.ts:**

- `PUT /:id/stage` → `updateCandidateStage`

### Validaciones

- Validar que los IDs sean numéricos
- Validar que positionId y currentInterviewStep estén en el body del PUT
- Manejar errores de Prisma (P2025 para registro no encontrado)
- Retornar mensajes de error apropiados

## Flujo de Datos

```
GET /positions/:id/candidates
  → positionController.getCandidatesByPosition
    → positionService.getCandidatesByPosition
      → Prisma: Application.findMany con includes
        → Calcular promedio de scores
          → Retornar array formateado

PUT /candidates/:id/stage
  → candidateController.updateCandidateStage
    → candidateService.updateCandidateStage
      → Prisma: Application.updateMany
        → Retornar aplicación actualizada
```

## Consideraciones

1. **Puntuación media**: Solo considerar interviews con score no null
2. **Si no hay interviews**: Retornar `averageScore: null` o `0`
3. **Validación de etapa**: Verificar que el `currentInterviewStep` exista en InterviewStep
4. **Manejo de errores**: Usar try-catch en controladores y servicios
5. **Códigos HTTP**: 200 (éxito), 400 (validación), 404 (no encontrado), 500 (error servidor)