# Backend

This directory contains the public Spring Boot API.

## Ownership

- Framework: Spring Boot 4.2.x. See [ADR 0011](../docs/adr/0011-spring-boot-4.md).
- Runtime: Java 21.
- Build: Maven.
- Packaging: executable Spring Boot jar and Spring Boot buildpack image.

## Boundaries

- Keep the backend as the system of record for server-side behavior.
- Publish OpenAPI documentation for public endpoints.
- Keep implemented behavior, structured errors, correlation behavior, and OpenAPI contract changes aligned in the same API slice.
- Add explicit validation, structured errors, request correlation, and narrow CORS rules with the first API slice.
- Do not store durable visitor-submitted data or add private authenticated areas without an ADR and threat-model update.
- Keep sample configuration obviously fake and free of real secrets, credentials, and account IDs.

## Runtime Status API

The first backend slice implements the public runtime status boundary from [ADR 0009](../docs/adr/0009-first-backend-vertical-slice.md):

- `GET /api/v1/health`
- `GET /api/v1/version`
- structured public-safe errors
- request correlation through `X-Correlation-ID`
- narrow CORS for the intended local frontend origin

Both endpoints are read-only and accept no request body, query parameters, or path parameters.

Do not add product data, persistence, authentication, contact workflows, analytics collection, or other visitor-submitted data in this slice.

Frontend TypeScript clients for these endpoints should be generated from `contracts/runtime-status.openapi.json` under `frontend/src/api/generated/runtime-status/` once the generated-client scripts are implemented. A backend API change is incomplete until backend behavior, the source contract, generated frontend output, and drift checks agree.

## Local Verification

From the repository root:

```powershell
cd backend
mvn --batch-mode verify
```

Run the API locally:

```powershell
cd backend
mvn --batch-mode spring-boot:run
```

Build a local container image with Spring Boot buildpacks:

```powershell
cd backend
mvn --batch-mode spring-boot:build-image -Dspring-boot.build-image.imageName=personal-api:local
```

The image command requires a local Docker-compatible runtime. The API uses the standard trust store. The build omits the optional Paketo helper for adding custom CA certificates at startup. Review the image configuration before introducing runtime certificate bindings.

Example local checks:

```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/v1/health" -Headers @{ "X-Correlation-ID" = "req_20260115_103000_demo" }
Invoke-RestMethod -Uri "http://localhost:8080/api/v1/version"
```

Build and smoke-test the backend container from the repository root:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/backend/smoke-container.ps1 -ImageName personal-api:local
```

CI builds the same buildpack image, scans it with Trivy, and exercises `/api/v1/health` and `/api/v1/version` from the running container. Keep Dockerfile-based packaging out of this repository unless the workflow security gates are updated for that path.
