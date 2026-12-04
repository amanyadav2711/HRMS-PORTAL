# Verified business API inventory

Source snapshot: 4 December 2026. The first 15 methods are implemented in **hrmsattendanceservice**; the payroll section documents the newly supplied payroll service. Gateway routes are verified from configuration, not from live HTTP calls. No method below declares an authenticated principal, token or session requirement. No implicit `/api` prefix exists. No endpoint accepts pagination or sorting parameters.

Source roots: `backend/hrmsattendanceservice/src/main/java/org/example/{controller,service,entity,dto,repository}`. Controllers: EmployeeController (8 methods), AttendanceController (6), LoginController (1). Gateway source: `backend/hrmsconfigserver/src/main/resources/config/hrmsapigateway.properties`.

## Reusable JSON shapes

Examples below illustrate contracts only; they are not loaded into the UI. Numeric IDs and example values are illustrative. Optional strings may be null. Jackson's default LocalDate/LocalDateTime serialization is expected from source and must be confirmed against live responses.

**E — Employee response** (password never serialized):
```json
{"id":12,"name":"Example Employee","email":"person@example.invalid","designation":"Engineer","stack":"Java"}
```

**C — Employee create request** (no id needed):
```json
{"name":"Example Employee","email":"person@example.invalid","designation":"Engineer","stack":"Java","password":"<user-entered-password>"}
```

**U — Employee partial update request** (example; all fields individually optional):
```json
{"designation":"Senior Engineer","stack":"Java, React"}
```

**L — Credentials request**:
```json
{"email":"person@example.invalid","password":"<user-entered-password>"}
```

**A — Attendance response**:
```json
{"attendanceId":41,"employee":{"id":12,"name":"Example Employee","email":"person@example.invalid","designation":"Engineer","stack":"Java"},"attendancedate":"2026-12-04","inTime":"2026-12-04T09:00:00","outTime":null,"comment":"Present"}
```
After checkout, `outTime` contains a local date-time string. Neither timestamp carries a zone. No password is serialized in the nested employee.

**S — Summary response**:
```json
{"employeeId":12,"month":12,"year":2026,"presentDays":1}
```

**Error contracts**:
- Explicit validation: `{"message":"Name is required"}` (or Email/Password is required, Email already registered).
- Credential failure: `{"message":"Invalid email or password"}`; `/v1/login` also includes `"status":"error"`.
- ResponseStatusException / framework failures: status is known where stated, body **not guaranteed** by custom code. It may be default Spring JSON, ProblemDetail or an empty body depending on framework settings/content negotiation. Frontend supports these variants without exposing raw 5xx content.
- Type mismatch/missing required parameter/malformed JSON: framework 400; unsupported method: framework 405. Unexpected persistence failures can produce 500; no global translation exists.

## EmployeeController — gateway configured for every row

Base path `/v1/user`. No query parameters for any row. The approved /v1/user/** predicate routes these to the attendance service. Frontend workflows use the gateway; runtime availability still requires live verification.

| Method and path | Path variables | Request | Success response | Validation, business rules and errors |
| --- | --- | --- | --- | --- |
| GET `/v1/user/` | None | No body | 200 plain text `Welcome to ABES HRMS` | Static welcome string; trailing slash is the declared path. |
| POST `/v1/user/addEmp` | None | JSON C | 201 JSON E | Nonblank name/email/password; designation/stack optional. Email trimmed; duplicate email rejected; input id reset; password BCrypt-encoded. Validation -> 400 `{message}`. No email-format, password-strength or field-length rule. Persistence failures not caught. |
| POST `/v1/user/register` | None | JSON C | 201 JSON E | Same rules and errors as addEmp; delegates to the same service method. |
| GET `/v1/user/getEmp` | None | No body | 200 array of E, possibly `[]` | Returns every employee via findAll; no sort/page contract. |
| GET `/v1/user/findbyid/{id}` | `id`: Java long | No body | 200 E | Unknown ID -> 404 empty body. Invalid numeric path -> framework 400. No positivity annotation. |
| DELETE `/v1/user/deleteEmp/{id}` | `id`: Java long | No body | 200 plain text `Employee deleted successfully` | Unknown ID -> 404 text `Employee not found`. Attendance FK may prevent deletion (unhandled persistence error); no cascade defined. A concurrent deletion may return the service's alternative `Employee not found with ID: {id}` text. |
| PUT `/v1/user/updateEmp/{id}` | `id`: Java long | JSON U; may also include name/email/password | 200 E | Unknown ID -> 404 empty. Nonblank name/email/password update; missing/blank ones preserve old values. Non-null designation/stack update, including empty strings. Email trimmed; duplicate email raises an **uncaught** IllegalArgumentException (typically 500). No new validation envelope should be assumed. |
| POST `/v1/user/login` | None | JSON L (Map of strings) | 200 `{"message":"Credentials verified"}` | Blank/missing/unknown email or mismatched password -> 401 `{message: "Invalid email or password"}`. Email trimmed, BCrypt match. No token/cookie session produced. |

## LoginController — gateway unavailable

| Method and path | Variables / query | Request | Response | Rules and errors |
| --- | --- | --- | --- | --- |
| POST `/v1/login` | None | JSON L (LoginRequest DTO) | 200 `{"message":"Login successful","status":"success","employee":E}` | Blank/missing email/password, unknown email, or wrong password -> 401 `{"message":"Invalid email or password","status":"error"}`. Trims email and checks BCrypt. The nested E map includes only id/name/email/designation/stack. No session/token. LoginResponse DTO is not used. |

## AttendanceController — gateway configured for every row

All request bodies are absent. Every `{employeeId}` is a Java Long; no explicit positivity validation exists. No auth requirement is implemented. Gateway forwards these paths unchanged to `lb://hrmsattendanceservice`.

| Method and path | Required query parameters | Success response | Validation, business rules and errors |
| --- | --- | --- | --- |
| POST `/v1/attendance/checkin/{employeeId}` | None | 200 A | Missing employee -> 404 `Employee not found` reason. Existing record for server-local today -> 409 `Employee has already checked in today` reason. Sets server-local date/time, `Present`, null outTime. Unique employee/date constraint; a race may cause an unhandled integrity failure. Not safe to retry blindly after timeout. |
| PUT `/v1/attendance/checkout/{employeeId}` | None | 200 A with outTime | Missing today's attendance -> 404 `Employee has not checked in today` reason; existing outTime -> 409 `Employee has already checked out` reason. No user-supplied time or comment. Do not auto-retry. |
| GET `/v1/attendance/all` | None | 200 array of A | All records, unsorted/unpaginated; empty result `[]`. No date filtering. |
| GET `/v1/attendance/employee/{employeeId}` | None | 200 array of A | All records for employee; unknown employee yields `[]`, not 404. |
| GET `/v1/attendance/count/{employeeId}` | None | 200 JSON number, e.g. `3` | Counts all records for employee; unknown employee yields `0`. This is not a monthly present-day count. |
| GET `/v1/attendance/summary/{employeeId}` | `month`: Integer 1–12; `year`: Integer 2000–2100 | 200 S | Employee existence checked first -> 404 if absent. Invalid month/year -> 400. Missing/non-numeric query -> framework 400. Counts distinct present dates inclusively in month where LOWER(comment) = 'present' and inTime is not null. Checkout not required; zero is legitimate. |

## Infrastructure and unavailable capabilities

- Gateway-own GET `/actuator/health` is exposed by dependency/configuration; frontend may explicitly check it through the same origin/proxy. Expected health payload includes `status` (such as UP/DOWN); other fields depend on runtime. An HTTP failure is shown as unknown/unconfirmed, not proof that every service is down.
- `health`, `info`, `metrics` are exposed by central common configuration to config clients; config server local exposure is health/info. No custom business request/response contract is supplied for these framework endpoints.
- Eureka registry/config server/springdoc endpoints are framework infrastructure, not additional application-defined business APIs. No direct browser probes are made to their ports.
- `/v1/payroll/**` routes to the supplied payroll service. Verified contracts and calculation rules appear below; src/api/payroll.js implements the wrappers.
- No department, leave, notification, search, payroll export, employee pagination, bulk attendance, daily overview, company aggregate, or session-refresh API is present. These must not be fabricated in later phases.

## Phase 2 verified update (supersedes Phase 1 gaps)

The user supplied `backend/hrmspayroll` during Phase 2. All its Java source, POM and sanitized properties were inspected. Its application identity is hrmspayrollservice. The user explicitly approved adding gateway route index 2: `/v1/user/**` to `lb://hrmsattendanceservice`. This is the only assistant-authored backend change; no schema, calculations or security were modified. The separate `/v1/login` controller is still unrouted.

### Payroll API contracts

All endpoints below are gateway-accessible by configuration under `/v1/payroll`. No auth requirements are implemented. No server pagination. Request DTO R: employeeId (required positive Long), salaryMonth (1–12), salaryYear (2000–2100), basicSalary (>=0.01, <=11 integer digits and 2 fraction digits), totalWorkingDays (1–31), allowances and deductions (required, >=0, <=11 integer digits and 2 fraction digits). All fields are required. Do not submit presentDays.

Response DTO P: id, employeeId, salaryMonth, salaryYear, basicSalary, totalWorkingDays, presentDays, absentDays, allowances, deductions, absenceDeduction, grossSalary, netSalary, status (PENDING/PAID), generatedAt, updatedAt, paidAt. Monetary fields serialize BigDecimal numbers; timestamps are zone-less LocalDateTime, paidAt may be null.

| Method/path | Request/query | Success | Errors/rules |
|---|---|---|---|
| POST `/v1/payroll` | R JSON | 201 P | Duplicate employee/period 409; salary validation 400; attendance 400/404/502/503 |
| GET `/v1/payroll` | None | 200 P[] | All records, no prescribed order |
| GET `/v1/payroll/{id}` | Long id | 200 P | 404 missing payroll |
| GET `/v1/payroll/employee/{employeeId}` | Long employeeId | 200 P[] | Empty for no records; does not prove employee exists |
| GET `/v1/payroll/monthly` | month 1–12, year 2000–2100 | 200 P[] | Query conversion/validation may return framework 400 |
| GET `/v1/payroll/status/{status}` | PENDING or PAID enum | 200 P[] | Invalid enum framework 400 |
| PUT `/v1/payroll/{id}` | R JSON | 200 P | Re-fetches attendance and recalculates; PAID or duplicate period 409; missing 404 |
| PATCH `/v1/payroll/{id}/paid` | No body | 200 P | Sets paidAt; already PAID is idempotent; missing 404. Records status only, no payment transfer. |
| DELETE `/v1/payroll/{id}` | No body | 204 no content | PAID 409; missing 404 |
| GET `/v1/payroll/hello` | None | 200 text `Hello from HRMS Payroll Service!` | Service test, not business data |
| GET `/v1/payroll/attendance/{employeeId}` | Long employeeId | 200 attendance JSON | Feign history passthrough; failure 400/404/503 |

Example R: `{ "employeeId":12,"salaryMonth":11,"salaryYear":2026,"basicSalary":30000,"totalWorkingDays":30,"allowances":1000,"deductions":500 }`. Example response with 28 actual present days: absentDays 2, absenceDeduction 2000, grossSalary 31000, netSalary 28500, status PENDING (illustration only, never product fixture data).

PayrollService rejects future months (server calendar), working days beyond calendar days, presentDays outside 0..workingDays, mismatched/null attendance response, and negative net salary. Absence deduction = basic * absent / workingDays, rounded to 2 HALF_UP; gross = basic + allowances; net = gross - absenceDeduction - deductions. Backend remains authoritative; frontend does not estimate it.

Payroll entity has unique employee/period constraint, optimistic @Version locking, no JPA relation to employees in another database, and lifecycle timestamps. GlobalExceptionHandler emits `{timestamp,status,message,path}`, with `errors: {field: message}` for validation. Constraint and optimistic conflicts map to 409. Frontend extracts validation field messages and suppresses raw 5xx internals.

AttendanceIntegrationService wraps Feign in named circuit breaker attendanceService. Feign 404 -> 404, 400 -> 400, other errors/open circuit -> 503; no fabricated fallback. Invalid summary identity -> 502. @EnableFeignClients is present. Payroll POM confirms Web MVC, JPA/MySQL, validation, OpenFeign, LoadBalancer, Eureka, Config Client, Resilience4j, springdoc 3.1.1, tracing and Actuator (Actuator dependency is duplicated in supplied POM). No dependency edits made.

Live read checks during Phase 2: localhost:8080 refused connections for health, employees, attendance and payroll. Live monthly and mutations remain pending. Synthetic browser checks do not establish service availability.

