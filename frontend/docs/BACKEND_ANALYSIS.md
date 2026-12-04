
> Current state: Phase 2 added the approved employee gateway route and the user supplied backend/hrmspayroll. See the Phase 2 verified update in API_INVENTORY.md; earlier missing-source/route notes below are historical.
# Backend analysis — Phase 1

Source inspection date: 4 December 2026. Source verification is not runtime verification. No backend files were modified, built, started, or migrated. The frontend directory was empty before this phase. No pre-existing AGENTS.md was found in the workspace or applicable ancestor directories.

## Scope and evidence

Recursively inspected all four service POMs, every source Java file (main and test), local application properties, and every native centralized properties file. Generated `target/` outputs are not authoritative. The actual workspace contains:

| Service directory | Main class | Responsibility | Configured port |
| --- | --- | --- | --- |
| `backend/hrmseurekaserver` | `org.example.Main` | `@EnableEurekaServer`, standalone registry | 8761 |
| `backend/hrmsconfigserver` | `org.example.HrmsConfigServerApplication` | `@EnableConfigServer`, native `classpath:/config/` | 8888 |
| `backend/hrmsapigateway` | `org.example.HrmsApiGatewayApplication` | Discovery-backed Web MVC gateway | 8080 (central config) |
| `backend/hrmsattendanceservice` | `org.example.hrmsdatabaseApplication` | Employees, credential checks, attendance | 8081 (central config) |
| **No payroll source directory** | Not available | Only centralized payroll properties and a gateway route exist | 8082 (configured only) |

Common POM declarations: Java 21, Spring Boot 4.1.2, Spring Cloud BOM 2025.1.5. These are reported from source, not independently proven to resolve or start. Gateway and attendance POMs include Web MVC, Data JPA, H2/runtime and H2 console, MySQL connector, Lombok, Config Client, Eureka Client, springdoc 3.1.1, security-crypto, Actuator, Zipkin starter and MVC/JPA test starters. Gateway additionally includes gateway-server-webmvc and LoadBalancer. Its artifactId is `hrmsdatabase`, despite service identity `hrmsapigateway`. Config server declares Config Server, Eureka Client and Actuator; Eureka declares Eureka Server. All use the Spring Boot Maven plugin. Only config server includes a Maven wrapper (configured distribution 3.10.2) and a generated `contextLoads` test.

## Configuration and infrastructure

- Gateway and attendance local properties require `configserver:http://localhost:8888` (not optional). Their application names select the centralized files.
- Config server uses native configuration and registers with Eureka. Eureka itself disables registry fetching and self-registration.
- Central common properties point discovery at localhost:8761, prefer IP registration, set tracing sampling to 1.0, define correlation logging and configure Zipkin export on port 9411 at `/api/v2/spans`.
- Central attendance properties configure MySQL on port 3306, MySQL dialect, Hibernate `ddl-auto=update`, SQL display and formatted SQL. Credentials are not reproduced here. Local attendance configuration contains a database credential; do not copy it into any frontend file or log.
- Payroll central properties also configure MySQL:3306, `ddl-auto=update`, SQL logging, `open-in-view=false`, and port 8082. These settings do not prove a payroll application exists.
- Config server exposes Actuator health/info. Central common settings expose health/info/metrics to config clients. Eureka has no declared Actuator dependency. No custom health aggregation or downstream health gateway route was found.
- Attendance and gateway have springdoc dependencies but no custom OpenAPI configuration or source-defined docs aggregation route. Payroll config declares `/swagger-ui.html` but its source is absent. Do not assume docs routing across the gateway.
- No executable Zipkin/MySQL provisioning, Docker Compose, deployment files, or root Maven aggregator was present. Frontend port 5173 is configured in this phase, matching the employee/login CORS origins.

## Gateway routing

Authoritative file: `backend/hrmsconfigserver/src/main/resources/config/hrmsapigateway.properties`.

| Predicate | Destination | Consequence |
| --- | --- | --- |
| `/v1/attendance/**` | `lb://hrmsattendanceservice` | Six attendance endpoints are source-routed, without rewriting |
| `/v1/payroll/**` | `lb://hrmspayrollservice` | Routing config exists, but no verified endpoint implementation |
| No `/v1/user/**` predicate | None | Employee APIs cannot be integrated through current gateway config |
| No `/v1/login` predicate | None | Separate credential verification controller is not routed |

No programmatic routes, security filters, path-rewrite filters or global CORS config were found. `@CrossOrigin(http://localhost:5173)` exists only on EmployeeController and LoginController. Local Vite proxy avoids browser cross-origin requests. Production requires a same-origin reverse proxy (including history fallback) or explicitly approved gateway CORS configuration.

## Entities and persistence

`Employee`: generated `Long id`; `name`, `email`, `designation`, `stack`; password stored in a non-null `password_hash` column. Jackson marks password WRITE_ONLY, so both direct and nested employee responses omit it. There are no salary, department, role, employment-status or joined-date fields. Email has no entity-level unique constraint or email-format validation.

`Attendance`: generated `Long attendanceId`, eager many-to-one Employee via non-null `empid`, non-null LocalDate `attendancedate`, LocalDateTime `inTime`/`outTime`, free-form String `comment`. Database uniqueness is `(empid, attendancedate)`. No inverse collection or cascade delete is declared. Deleting an employee with attendance can therefore hit a foreign-key failure. Do not presume safe cascade removal.

`EmployeeRepository` extends JpaRepository and adds `findByEmail`. `AttendanceRepository` provides per-employee history, total record count, a date-between finder, employee/date lookup, and a JPQL distinct-present-day count. Date-between retrieval is not exposed by a controller. Lists are unpaginated and unsorted; frontend pagination is only over a fully fetched list.

## Service behavior

`EmployeeService`:

- Add requires nonblank name/email/password, trims email, rejects an already found email, resets caller-supplied id and BCrypt-encodes the password. Registration delegates to the same method.
- Update selectively changes nonblank name/email/password; designation/stack change when non-null (empty strings are accepted). A duplicate email raises IllegalArgumentException, which update's controller does not catch. Omitted password preserves the existing hash. This is partial-update behavior behind a PUT endpoint.
- Find missing ID returns null, translated to 404 by controller. Lists use `findAll`. Delete checks existence then deletes. No transaction-level uniqueness guarantee for email is visible.
- Credential verification trims email, checks blank inputs and calls BCrypt matches. It returns only a boolean.

`AttendanceService` is transactional; reads are read-only:

- Check-in requires an existing employee and no attendance record for the server's current local date. It sets local check-in time, null checkout and comment `Present`. Missing employee -> 404; duplicate -> 409. Database uniqueness is the final concurrency guard; racing duplicate inserts have no custom exception translation.
- Check-out looks up employee/current server date. No record -> 404; already checked out -> 409; otherwise sets server-local time. No custom duration, late, absence, leave, holiday or overtime rules exist.
- History for a nonexistent employee returns an empty list; count returns 0. These methods do not validate employee existence.
- Monthly summary first verifies employee existence, then validates month 1–12 and year 2000–2100. It counts distinct dates inclusively within that calendar month with case-insensitive `comment = present` and non-null check-in. Checkout is not required. A valid empty month yields 0. This count is **not** a salary, paid-day or scheduled-workday rule.

LocalDateTime responses contain no zone; the browser must not reinterpret them as UTC. Backend calendar boundaries may differ from the user's local date. No server timezone is configured in the inspected source.

## DTOs, validation and errors

Three DTO classes exist: AttendanceSummaryDto (`employeeId`, `month`, `year`, `presentDays`), LoginRequest (`email`, `password`) and LoginResponse (`id`, `name`, `email`, `designation`, `stack`). LoginResponse is unused: the login controller assembles a map containing `message`, `status`, and `employee`. Most APIs expose entities, so this is not an exclusively DTO-based backend.

No enums, Bean Validation annotations, validation starter, `@Valid`, `@ControllerAdvice`, or global exception handler were found. Add/register catch IllegalArgumentException to return 400 `{ "message": "..." }`; login failures return explicit 401 maps. Attendance raises ResponseStatusException, missing entity reads may return an empty 404 body, and delete returns text. Default framework error JSON/content negotiation must be checked at runtime; do not hard-code an invented universal error envelope. The frontend handles `message`, ProblemDetail `detail`, safe short plain text, empty bodies, cancellation, timeout, network errors and generic 5xx messages.

## Authentication

No SecurityFilterChain, Spring Security web starter, authorization annotations, JWT signing/verification, cookie session creation or authenticated business API requirement is present. BCrypt is a password-hashing utility, not an authentication session. Both login contracts only verify credentials. The frontend deliberately has no login gate, token storage, JWT interceptor, roles or logout menu. Credential API wrappers document the real responses but are unused and blocked by missing routes. Deployment with employee data requires a separately designed and approved access-control model.

## Payroll, Feign and resilience

The payroll properties declare 5-second Feign connect/read timeouts; an `attendanceService` count-based circuit breaker (window 5, minimum 5, failure threshold 50%, open wait 10s, half-open calls 2, automatic transition); a 3-second time limiter; and Feign Micrometer observation. No payroll POM, controller, entity, DTO, Feign interface, `@EnableFeignClients`, resilience annotation or fallback implementation exists in the workspace. These are configuration intentions, not verified functioning capabilities. Employee → attendance → monthly summary is traceable; the continuation into automatic payroll cannot be analyzed without source.

## Proposed backend changes — NOT IMPLEMENTED

1. **Smallest employee integration fix:** add a gateway route to `lb://hrmsattendanceservice` for `/v1/user/**`. This enables existing employee operations without changing contracts.
2. **Only if credential verification is needed:** add a route for exact `/v1/login` (and optionally its trailing-slash form, after confirming controller matching). This does not establish protected authentication.
3. **Payroll blocker:** obtain the existing payroll service source first. Do not add speculative salary fields, routes or calculation logic.
4. **Small error consistency improvement:** catch duplicate-email IllegalArgumentException on update, or introduce a narrowly scoped exception handler returning 400 with `message`. Inspect other integrity failures before promising standardized errors.
5. **Separate production design:** approve actual session/token access control, server-side input validation, email uniqueness, deletion semantics and production CORS only when required. Frontend checks cannot substitute for backend enforcement.

Each item requires explicit user approval before a future session edits backend code or configuration. No approval is needed to continue frontend work within current contracts.

## Verification limits

No backend compilation, dependency-resolution check, database connection, mutation request, payroll calculation or live end-to-end integration is claimed. Do not start the services casually: their existing `ddl-auto=update` can modify database schemas. Frontend verification and runtime reachability results are recorded separately in PROJECT_STATUS.md.

