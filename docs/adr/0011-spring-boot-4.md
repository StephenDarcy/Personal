# ADR 0011. Upgrade the runtime status API to Spring Boot 4

## Status

Accepted. This updates the framework version chosen in [ADR 0004](0004-backend-runtime-and-api-boundary.md).

## Context

The repository dependency scan identified findings in Spring Boot, Spring Framework, the embedded servlet container, JSON parsing and logging. The [Spring Boot advisory](https://github.com/advisories/GHSA-qrf8-rpgm-gx6r) lists the available 3.5 releases through 3.5.16 as affected. A patch upgrade within 3.5 leaves an outstanding finding.

## Decision

Use Spring Boot 4.2.1 and its managed dependency versions with Java 21 and Maven. Use the MVC application and test starters, the Jackson 3 mapper for structured errors and the current Spring Web error configuration. Keep the existing HTTP and OpenAPI contracts.

## Consequences

The dependency upgrade changes the executable API and its container image. Verify the API tests, dependency scan, container build, image scan and health and version responses before merging. The portfolio remains a static export with a separate release process.
